import type { ListingSummary } from '@/types/listing'
import { cn } from '@/lib/utils'

type BrokerFields = Pick<
  ListingSummary,
  'brokerageName' | 'listingAgent' | 'listingContactPhone' | 'listingContactEmail'
>

/**
 * The NWMLS listing broker attribution string, in the exact format NWMLS
 * prescribes (MLS GRID IDX Rule 22; NWMLS compliance notice via MLS Grid,
 * effective 2026-10-15):
 *
 *   Listing Broker: [firm name]; [broker name]; [contact phone]; [contact email]
 *
 * A phone or email the feed does not provide for a listing is simply omitted.
 * Returns undefined when there is no firm name — fabricated placeholder data
 * carries none and must stay unbranded.
 */
export function listingBrokerText(l: BrokerFields): string | undefined {
  if (!l.brokerageName) return undefined
  const parts = [
    l.brokerageName,
    l.listingAgent,
    l.listingContactPhone,
    l.listingContactEmail,
  ].filter(Boolean)
  return `Listing Broker: ${parts.join('; ')}`
}

/**
 * Renders the listing broker attribution. NWMLS display rules for this line —
 * do NOT restyle it smaller, lighter or further from the button for parity:
 *  - font size and color as prominent as any call-to-action / contact-broker
 *    button (the site's buttons are 13–14px bold; this is 15px semibold in the
 *    full text color — pass `text-white` only on a dark band);
 *  - placed adjacent to every contact-broker button on the display;
 *  - above the fold where there is no contact-broker button;
 *  - the same on web and mobile.
 */
export function ListingBrokerAttribution({
  listing,
  className,
}: {
  listing: BrokerFields
  className?: string
}) {
  const text = listingBrokerText(listing)
  if (!text) return null
  return (
    <p
      className={cn(
        'font-body text-[15px] font-semibold leading-[1.5] text-site-text [overflow-wrap:anywhere]',
        className,
      )}
    >
      {text}
    </p>
  )
}
