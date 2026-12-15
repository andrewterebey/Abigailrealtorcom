import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/site/container'
import { PageIntroBand } from '@/components/site/page-intro-band'
import { ContactCta } from '@/components/home/contact-cta'
import { provider } from '@/lib/idx'
import {
  NEIGHBORHOODS,
  NEIGHBORHOOD_SLUGS,
  readNeighborhoodsIndexIntro,
} from '@/lib/neighborhoods'

const META_TITLE = 'Explore Washington Neighborhoods - A Comprehensive Guide'
const META_DESCRIPTION =
  'Learn more about neighborhoods in Washington to help you decide which one is best for you. Contact Abigail Anderson today for other information. Call her now!'
const META_IMAGE = '/images/neighborhoods-background.jpg'

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: '/areas' },
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [{ url: META_IMAGE, width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [META_IMAGE],
  },
}

// Card figures come from the listings feed; refresh with it (the provider's
// own fetches revalidate every 5 minutes).
export const revalidate = 300

/** Listings priced below this are leases and placeholder prices in the feed
 *  ($1, $2,650/mo…), not homes for sale — left out of the card figures. */
const MIN_SALE_PRICE = 100_000

type AreaStats = { count: number; min: number; max: number }

/** Active listings in a city: how many, and the cheapest / dearest price.
 *  Asks the IDX provider directly (server component; see the note in
 *  neighborhoods/[slug]/page.tsx). Null when the feed is unavailable or the
 *  area has no listings (e.g. "Eastside" is a region, not a feed city). */
async function fetchAreaStats(city: string): Promise<AreaStats | null> {
  try {
    const filter = {
      city,
      status: 'for-sale' as const,
      minPrice: MIN_SALE_PRICE,
    }
    const [low, high] = await Promise.all([
      provider.list(filter, { limit: 1, offset: 0, sort: 'price-asc' }),
      provider.list(filter, { limit: 1, offset: 0, sort: 'price-desc' }),
    ])
    if (low.total === 0 || !low.items[0] || !high.items[0]) return null
    return {
      count: low.total,
      min: low.items[0].price,
      max: high.items[0].price,
    }
  } catch (err) {
    console.error(`[areas/${city}] stats unavailable:`, err)
    return null
  }
}

/** $541K, $1.4M — compact, like a price tag. */
function compactPrice(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000
    return `$${m >= 10 ? Math.round(m) : m.toFixed(1)}M`
  }
  return `$${Math.round(n / 1000)}K`
}

export default async function AreasPage() {
  const intro = readNeighborhoodsIndexIntro()
  const stats = await Promise.all(
    NEIGHBORHOOD_SLUGS.map((slug) => fetchAreaStats(NEIGHBORHOODS[slug].name)),
  )
  // NWMLS source attribution for the feed-derived figures — the exact
  // NWMLS-approved string, shown only when the licensed feed is on.
  const showSource =
    process.env.NEXT_PUBLIC_IDX_NWMLS === 'true' && stats.some(Boolean)

  return (
    <main>
      <PageIntroBand
        crumb="Areas"
        title={intro.heading}
        subtitle={intro.paragraph || undefined}
      />

      <section aria-label="Areas" className="py-16 md:py-20">
        <Container>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NEIGHBORHOOD_SLUGS.map((slug, i) => {
              const n = NEIGHBORHOODS[slug]
              const s = stats[i]
              return (
                <li key={slug}>
                  <Link
                    href={`/neighborhoods/${slug}`}
                    className="group flex h-full flex-col border border-black/10 bg-white transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={n.cardImage}
                        alt={`${n.name} neighborhood`}
                        fill
                        priority={i < 3}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-[700ms] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6 md:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="text-[26px] leading-[1.25] md:text-[30px]">
                          {n.name}
                        </h2>
                        <ArrowUpRight
                          aria-hidden
                          className="mt-1 h-5 w-5 shrink-0 text-site-brown transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          strokeWidth={1.5}
                        />
                      </div>
                      <p className="mt-3 font-body text-[14px] leading-[1.6] text-site-text-muted">
                        {n.blurb}
                      </p>
                      {s ? (
                        <div className="mt-auto pt-5">
                          <p className="font-body text-[13px] text-site-text-muted">
                            {s.count.toLocaleString()}{' '}
                            {s.count === 1 ? 'home' : 'homes'} for sale
                          </p>
                          <p className="mt-1 font-body text-[16px] font-medium text-site-text">
                            {s.min === s.max
                              ? compactPrice(s.min)
                              : `${compactPrice(s.min)} – ${compactPrice(s.max)}`}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
          {showSource ? (
            <p className="mt-8 font-body text-[15px] leading-[1.6] text-site-text">
              Listings courtesy of the Northwest Multiple Listing Service, as
              distributed by MLS GRID
            </p>
          ) : null}
        </Container>
      </section>

      <ContactCta />
    </main>
  )
}
