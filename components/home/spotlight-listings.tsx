import { headers } from 'next/headers'
import { Container } from '@/components/site/container'
import { SpotlightCarousel } from './spotlight-carousel'
import { OWN_BROKERAGE_NAME, type ListingSummary } from '@/types/listing'

type ApiResponse = {
  items: ListingSummary[]
  total: number
  limit: number
  offset: number
}

async function getSpotlightListings(): Promise<ListingSummary[]> {
  const hdrs = await headers()
  const host = hdrs.get('host') ?? 'localhost:3000'
  const protocol = host.startsWith('localhost') ? 'http' : 'https'
  // 'mid-first': lead with homes around the $1M mark rather than the most
  // expensive listings (Andrew, 2026-12-03). An ordering only — see ListingSort.
  const params = new URLSearchParams({
    status: 'for-sale',
    limit: '6',
    sort: 'mid-first',
  })
  // NWMLS: a member site may only FEATURE its own brokerage's listings
  // (idx@nwmls.com review, 2026-07-13), so the spotlight is restricted to the
  // licensed firm whenever the licensed feed is active. Placeholder mode has
  // no brokerage names to filter on (and no NWMLS obligations).
  if (process.env.MLSGRID_TOKEN) params.set('brokerage', OWN_BROKERAGE_NAME)
  const res = await fetch(
    `${protocol}://${host}/api/listings?${params.toString()}`,
    { next: { revalidate: 300 } },
  )
  if (!res.ok) return []
  const data: ApiResponse = await res.json()
  return data.items
}

export async function SpotlightListings() {
  const items = await getSpotlightListings()
  if (items.length === 0) return null

  return (
    <section
      aria-label="Spotlight listings"
      className="py-16 md:py-20 lg:py-24"
    >
      <Container className="text-center">
        <p className="font-body text-[12px] font-bold uppercase tracking-[0.2em] text-site-nude">
          Featured Listings
        </p>
        <h2 className="mt-3 text-[32px] leading-[1.2] md:text-[40px] lg:text-[43px]">
          Spotlight Listings
        </h2>

        <SpotlightCarousel items={items} />
      </Container>
    </section>
  )
}
