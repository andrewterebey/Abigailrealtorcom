import Image from 'next/image'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { STATUS_LABELS, type ListingSummary } from '@/types/listing'
import { displayCdom } from '@/lib/cdom'
import { ListingBrokerAttribution } from './listing-broker-attribution'
import { cn } from '@/lib/utils'

type ListingCardProps = {
  listing: ListingSummary
  priority?: boolean
  className?: string
}

function formatPrice(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export function ListingCard({ listing, priority = false, className }: ListingCardProps) {
  const {
    slug,
    mlsNumber,
    address,
    city,
    state,
    zip,
    price,
    beds,
    baths,
    sqft,
    status,
    primaryImage,
    brokerageName,
    coBrokerageName,
  } = listing
  const cdom = displayCdom(listing)

  return (
    <article className={cn('group flex flex-col text-left', className)}>
      <Link
        href={`/properties/${slug}`}
        aria-label={`${address}, ${city}`}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
          <Image
            src={primaryImage}
            alt={`${address}, ${city}, ${state} ${zip}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[700ms] group-hover:scale-[1.03]"
            priority={priority}
          />
          <span
            className={cn(
              'absolute left-4 top-4 rounded-full bg-site-nude px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm',
              status === 'pending' && 'bg-black',
              status === 'sold' && 'bg-black',
            )}
          >
            {listing.statusLabel ?? STATUS_LABELS[status]}
          </span>
          {/* Decorative favorite — live's IDX has it functional behind a login gate;
              we render the affordance without wiring it (no auth in scope). */}
          <span
            aria-hidden
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-site-text shadow-sm transition-colors group-hover:bg-white"
          >
            <Heart className="h-4 w-4" strokeWidth={1.5} />
          </span>
        </div>
      </Link>

      <div className="mt-5">
        <Link href={`/properties/${slug}`} className="block">
          <h3 className="text-[21px] leading-[1.3]">{address}</h3>
        </Link>
        <p className="mt-1 font-body text-[13px] uppercase tracking-[0.1em] text-site-text">
          {city}, {state} {zip}
        </p>
        <p className="mt-2 font-body text-[12px] uppercase tracking-[0.12em] text-site-text-muted">
          {beds} BD | {baths} BA | {sqft.toLocaleString()} sqft
          {/* NWMLS-prescribed CDOM (lib/cdom.ts) — labeling required whenever
              days-on-market figures are shown. */}
          {typeof cdom === 'number' ? ` | ${cdom} CDOM` : ''}
        </p>
        <p className="mt-3 font-display text-[22px] font-semibold leading-none text-site-text">
          {formatPrice(price)}
        </p>
        <p className="mt-3 font-body text-[11px] uppercase tracking-[0.14em] text-site-text-muted">
          MLS# {mlsNumber}
        </p>

        {/* NWMLS-required attribution, adjacent to the property info. Renders
            only for genuine feed data (brokerageName present); fabricated
            placeholder data stays unbranded
            (content/legal/nwmls-idx-vendor-requirements.md §1, §7).
            1. Listing broker, in NWMLS's prescribed format "Listing Broker:
               firm; broker; phone; email" (Rule 22; compliance notice effective
               2026-10-15). A card has no contact-broker button, so the line
               must simply be on the card with the listing — and as prominent
               as a call-to-action: 15px semibold in the full text color, which
               is also at or above every property-detail line here (city 13px,
               beds/baths/sqft 12px, MLS# 11px — the Rule 22 "not smaller than
               the median" test, restated by idx@nwmls.com 2026-06-22).
            2. Buyer brokerage on sold listings (Rule 22 NWMLS override).
            3. The NWMLS source. */}
        {brokerageName && (
          <div className="mt-3">
            <ListingBrokerAttribution listing={listing} />
            <p className="mt-1 font-body text-[15px] leading-[1.5] text-site-text">
              {status === 'sold' && coBrokerageName
                ? `Buyer Brokerage: ${coBrokerageName} · `
                : ''}
              Northwest Multiple Listing Service, as distributed by MLS GRID
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
