import {
  ACTIVE_STATUSES,
  MID_FIRST_FLOOR,
  MID_FIRST_GROUPS,
  normalizeBrokerageName,
} from '@/types/listing'
import type {
  IDXProvider,
  ListingDetail,
  ListingFilter,
  Pagination,
} from './provider'
import { toSummary } from './mlsgrid-provider'

/**
 * Serves the licensed NWMLS feed from the Supabase Postgres mirror that
 * scripts/sync-idx.ts maintains (table `public.listings`: `record` jsonb plus
 * GENERATED search columns that mirror lib/idx/filter.ts semantics). This is
 * the production store — the full on-market feed plus a year of sold listings
 * is far too large for the bundled snapshot file MLSGridProvider reads.
 *
 * Reads go through PostgREST with the publishable (anon) key; RLS grants
 * public SELECT only. Results are cached for a few minutes — the feed itself
 * refreshes twice a day ([GRID §11]).
 *
 * Env: SUPABASE_URL, SUPABASE_ANON_KEY (server-only; not NEXT_PUBLIC_).
 */
const REVALIDATE_SECONDS = 300
const TABLE = 'listings'

function env(): { rest: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) return null
  return { rest: `${url}/rest/v1`, key }
}

export function supabaseProviderConfigured(): boolean {
  return env() !== null
}

async function rest(
  query: string,
  prefer?: string,
  allowPastEnd = false,
): Promise<Response> {
  const e = env()
  if (!e) throw new Error('SUPABASE_URL / SUPABASE_ANON_KEY not set')
  const res = await fetch(`${e.rest}/${TABLE}?${query}`, {
    headers: {
      apikey: e.key,
      Authorization: `Bearer ${e.key}`,
      ...(prefer ? { Prefer: prefer } : {}),
    },
    next: { revalidate: REVALIDATE_SECONDS },
  })
  // 416 = the requested offset is past the last row (possible in listMidFirst
  // if the table changes between its count and row queries); callers that
  // pass `allowPastEnd` treat it as an empty page.
  if (!res.ok && !(allowPastEnd && res.status === 416)) {
    throw new Error(`listings query failed ${res.status}: ${await res.text()}`)
  }
  return res
}

/** Row count of one 'mid-first' segment (no rows fetched). */
async function segmentCount(q: URLSearchParams): Promise<number> {
  const p = new URLSearchParams(q)
  p.set('select', 'id')
  p.set('limit', '0')
  const res = await rest(p.toString(), 'count=exact', true)
  return totalFromContentRange(res.headers.get('content-range')) ?? 0
}

/** A slice of one 'mid-first' segment. */
async function segmentRows(
  q: URLSearchParams,
  limit: number,
  offset: number,
): Promise<{ record: ListingDetail }[]> {
  const p = new URLSearchParams(q)
  p.set('select', 'record')
  p.set('limit', String(limit))
  p.set('offset', String(offset))
  const res = await rest(p.toString(), undefined, true)
  return res.status === 416
    ? []
    : ((await res.json()) as { record: ListingDetail }[])
}

/** Translate the shared ListingFilter onto the table's generated columns.
 *  Keep in step with lib/idx/filter.ts — same semantics, different engine. */
function filterParams(f: ListingFilter): URLSearchParams {
  const p = new URLSearchParams()
  if (f.city) p.append('city_lower', `eq.${f.city.toLowerCase()}`)
  if (f.zip) p.append('zip5', `eq.${f.zip}`)
  if (f.minPrice !== undefined) p.append('price', `gte.${f.minPrice}`)
  if (f.maxPrice !== undefined) p.append('price', `lte.${f.maxPrice}`)
  if (f.minBeds !== undefined) p.append('beds', `gte.${f.minBeds}`)
  if (f.minBaths !== undefined) p.append('baths', `gte.${f.minBaths}`)
  if (f.propertyType) p.append('property_type', `eq.${f.propertyType}`)
  if (f.brokerage) {
    p.append('brokerage_key', `eq.${normalizeBrokerageName(f.brokerage)}`)
  }
  if (f.bounds) {
    // Generated `lat` / `lng` columns (scripts/sql/listings.sql), indexed.
    p.append('lat', `gte.${f.bounds.south}`)
    p.append('lat', `lte.${f.bounds.north}`)
    p.append('lng', `gte.${f.bounds.west}`)
    p.append('lng', `lte.${f.bounds.east}`)
  }
  if (f.status) {
    // Active search includes Contingent ([GUID #5]; idx@nwmls.com 2026-07-13).
    if (f.status === 'for-sale') {
      p.append('status', `in.(${ACTIVE_STATUSES.join(',')})`)
    } else {
      p.append('status', `eq.${f.status}`)
    }
  }
  return p
}

function totalFromContentRange(header: string | null): number | null {
  // "0-19/147" or "*/0"
  const m = header?.match(/\/(\d+)$/)
  return m ? Number(m[1]) : null
}

// Listing ids are MLS numbers and slugs are [a-z0-9-], so they are safe to
// embed in a PostgREST `or=(…)` expression; anything else is rejected.
const SAFE_KEY = /^[a-z0-9-]+$/i

export class SupabaseProvider implements IDXProvider {
  async list(filter: ListingFilter, page: Pagination) {
    if (page.sort === 'mid-first') return this.listMidFirst(filter, page)
    const p = filterParams(filter)
    p.set('select', 'record')
    // Default order = photo first, price high→low (what the search has always
    // shown); an explicit sort is price-only so a cheap listing without a
    // photo still comes first when asked for cheapest-first.
    p.set(
      'order',
      page.sort === 'price-asc'
        ? 'price.asc,id.asc'
        : page.sort === 'price-desc'
          ? 'price.desc,id.asc'
          : 'has_photo.desc,price.desc,id.asc',
    )
    p.set('limit', String(page.limit))
    p.set('offset', String(page.offset))
    const res = await rest(p.toString(), 'count=exact')
    const rows = (await res.json()) as { record: ListingDetail }[]
    const total =
      totalFromContentRange(res.headers.get('content-range')) ??
      page.offset + rows.length
    return { items: rows.map((r) => toSummary(r.record)), total }
  }

  /**
   * 'mid-first' order (see ListingSort): for each status group in
   * MID_FIRST_GROUPS (Active, Pending, Sold) two segments read back to back —
   * photo listings at or above MID_FIRST_FLOOR, cheapest first, then the
   * group's other matches (photo first, price high→low). PostgREST cannot
   * order by an expression, so the page is stitched from range queries: every
   * segment is counted (in parallel), then only the segments the requested
   * page overlaps are fetched. A `status` filter narrows it to that one group.
   * Keep in step with sortListings in filter.ts.
   */
  private async listMidFirst(filter: ListingFilter, page: Pagination) {
    const groups = filter.status
      ? [filter.status === 'for-sale' ? ACTIVE_STATUSES : [filter.status]]
      : MID_FIRST_GROUPS
    const anyStatus: ListingFilter = { ...filter, status: undefined }
    const segments = groups.flatMap((statuses) => {
      const base = () => {
        const q = filterParams(anyStatus)
        q.append('status', `in.(${statuses.join(',')})`)
        return q
      }
      const head = base()
      head.append('price', `gte.${MID_FIRST_FLOOR}`)
      head.append('has_photo', 'is.true')
      head.set('order', 'price.asc,id.asc')
      const tail = base()
      tail.set('or', `(price.lt.${MID_FIRST_FLOOR},has_photo.is.false)`)
      tail.set('order', 'has_photo.desc,price.desc,id.asc')
      return [head, tail]
    })

    const counts = await Promise.all(segments.map(segmentCount))
    const end = page.offset + page.limit
    let start = 0
    const slices = segments.map((q, i) => {
      const from = Math.max(page.offset, start)
      const to = Math.min(end, start + counts[i])
      const offset = from - start
      start += counts[i]
      return to > from ? segmentRows(q, to - from, offset) : []
    })
    const rows = (await Promise.all(slices)).flat()
    return {
      items: rows.map((r) => toSummary(r.record)),
      total: counts.reduce((a, b) => a + b, 0),
    }
  }

  async get(id: string): Promise<ListingDetail | null> {
    if (!SAFE_KEY.test(id)) return null
    const p = new URLSearchParams({
      select: 'record',
      or: `(id.eq.${id},slug.eq.${id})`,
      limit: '1',
    })
    const res = await rest(p.toString())
    const rows = (await res.json()) as { record: ListingDetail }[]
    return rows[0]?.record ?? null
  }
}

/** "Data obtained as of" stamp of the most recent sync ([GRID §24]). */
export async function getDbDataAsOf(): Promise<string | undefined> {
  const p = new URLSearchParams({
    select: 'dataAsOf:record->>dataAsOf',
    order: 'synced_at.desc',
    limit: '1',
  })
  try {
    const res = await rest(p.toString())
    const rows = (await res.json()) as { dataAsOf?: string }[]
    return rows[0]?.dataAsOf ?? undefined
  } catch (err) {
    console.warn(`[supabase-provider] dataAsOf lookup failed: ${(err as Error).message}`)
    return undefined
  }
}
