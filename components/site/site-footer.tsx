import Image from 'next/image'
import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Container } from './container'
import { FooterMlsGridDisclaimer } from './footer-mls-grid'
import { buildDisclaimerParagraphs } from '@/lib/legal'
import { getDataAsOf } from '@/lib/idx'

const CONTACT = {
  name: 'Abigail Anderson',
  email: 'abigaila@johnlscott.com',
  phone: '(425) 236-2853',
  addressLine1: '11040 Main St Suite 200',
  addressLine2: 'Bellevue, WA 98004',
} as const

const SOCIALS = [
  { label: 'Facebook', href: '#', Icon: FacebookIcon },
  { label: 'Instagram', href: '#', Icon: InstagramIcon },
  { label: 'LinkedIn', href: '#', Icon: LinkedInIcon },
  { label: 'TikTok', href: '#', Icon: TikTokIcon },
] as const

export async function SiteFooter() {
  // MLS Grid IDX Rule §24 requires the "as of …" timestamp to be the date/time
  // the data was OBTAINED. In branded (real-feed) mode use the snapshot's
  // dataAsOf stamp; otherwise (placeholder/home-only) fall back to render time.
  const branded = process.env.NEXT_PUBLIC_IDX_NWMLS === 'true'
  const dataAsOf = branded ? await getDataAsOf() : undefined
  const disclaimer = buildDisclaimerParagraphs(
    dataAsOf ? new Date(dataAsOf) : new Date(),
  )
  const currentYear = new Date().getUTCFullYear()

  return (
    <footer className="bg-background text-site-text">
      <Container className="py-16 lg:py-20">
        <h4 className="text-[22px] tracking-[0.06em] md:text-[24px]">
          {CONTACT.name}
        </h4>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-10">
            <ContactItem
              icon={<Mail className="size-[22px]" strokeWidth={1.4} />}
              label="Email"
            >
              <a
                href={`mailto:${CONTACT.email}`}
                className="font-body text-[14px] font-semibold uppercase tracking-[0.08em] underline underline-offset-[6px] hover:text-site-nude"
              >
                {CONTACT.email}
              </a>
            </ContactItem>

            <ContactItem
              icon={<MapPin className="size-[22px]" strokeWidth={1.4} />}
              label="Address"
            >
              <address className="not-italic font-body text-[14px] font-semibold uppercase leading-[1.7] tracking-[0.08em]">
                {CONTACT.addressLine1}
                <br />
                {CONTACT.addressLine2}
              </address>
            </ContactItem>
          </div>

          <div className="lg:pl-8">
            <ContactItem
              icon={<Phone className="size-[22px]" strokeWidth={1.4} />}
              label="Phone Number"
            >
              <a
                href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}
                className="font-body text-[14px] font-semibold uppercase tracking-[0.08em] underline underline-offset-[6px] hover:text-site-nude"
              >
                {CONTACT.phone}
              </a>
            </ContactItem>
          </div>
        </div>

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[auto_1fr] lg:gap-12">
          <Image
            src="/images/home-footer-image-footer-image.png"
            alt="John L. Scott Real Estate"
            width={560}
            height={171}
            className="h-16 w-auto lg:h-20"
          />

          <div className="space-y-5 text-[14px] leading-[1.7] text-site-text">
            <p>
              <Link
                href="/dmca-notice"
                className="font-body text-[14px] font-semibold text-site-text underline underline-offset-[6px] hover:text-site-nude"
              >
                DMCA Notice
              </Link>
            </p>
            <p>{disclaimer.reliability}</p>
            <p>{disclaimer.idx}</p>
            <p>{disclaimer.copyright}</p>

            <div className="flex items-center gap-4 pt-4">
              <RealtorBadge />
              <EqualHousingBadge />
            </div>
          </div>
        </div>

        <hr className="mt-16 border-t border-black/10" />

        <div className="mt-10 flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <p className="font-body text-[14px] leading-[1.6] text-site-text">
            Real Estate Website Design by{' '}
            <span className="font-semibold">{CONTACT.name}</span>
          </p>
          <p className="font-body text-[14px] leading-[1.6] text-site-text">
            Copyright © {currentYear} |{' '}
            <Link
              href="/privacy-policy"
              className="underline underline-offset-[6px] hover:text-site-nude"
            >
              Privacy Policy
            </Link>
          </p>
          {/* Hrefs are "#" placeholders pending real URLs from Abigail (see
              CLAUDE.md §11 open questions). Wire them up before go-live. */}
          <ul className="flex items-center gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full bg-site-nude text-white transition-colors hover:bg-site-brown"
                >
                  <Icon className="size-[14px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <FooterMlsGridDisclaimer disclaimer={disclaimer} />
    </footer>
  )
}

function ContactItem({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-5">
      <span aria-hidden className="mt-[2px] shrink-0 text-site-text">
        {icon}
      </span>
      <div>
        <p className="font-body text-[12px] font-bold uppercase tracking-[0.22em] text-site-text">
          {label}
        </p>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  )
}

/**
 * REALTOR® membership mark — NAR's block "R" logo with the REALTOR®
 * wordmark (public/images/realtor-logo-png-transparent.png, supplied by
 * Andrew 2026-11-05). Abigail is a NAR member, so the mark may appear on
 * her site; it must not be recolored or restyled (NAR Membership Marks
 * Manual) — only scaled.
 */
function RealtorBadge() {
  return (
    <Image
      src="/images/realtor-logo-png-transparent.png"
      alt="REALTOR®"
      width={40}
      height={40}
      className="h-10 w-10 shrink-0"
    />
  )
}

/**
 * Equal Housing Opportunity logo (HUD; public/images/BLACK-transparent-
 * equal-housing-opportunity.png, supplied by Andrew 2026-11-05). Required on
 * real estate advertising under the Fair Housing Act's advertising
 * guidelines. Not the "Equal Housing Lender" variant — that one is for
 * mortgage lenders.
 */
function EqualHousingBadge() {
  return (
    <Image
      src="/images/BLACK-transparent-equal-housing-opportunity.png"
      alt="Equal Housing Opportunity"
      width={36}
      height={40}
      className="h-10 w-9 shrink-0"
    />
  )
}

// Inline social SVGs — this lucide-react build doesn't include brand icons.
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M13.5 21v-7.3h2.5l.4-2.9h-2.9V8.9c0-.8.3-1.4 1.5-1.4H16.5V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2H7.8v2.9h2.5V21h3.2Z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M4.5 8.5h3v11h-3v-11Zm1.5-4.6a1.7 1.7 0 1 1 0 3.5 1.7 1.7 0 0 1 0-3.5ZM10 8.5h2.9v1.5h.1c.4-.7 1.4-1.5 2.9-1.5 3.1 0 3.6 2 3.6 4.5v6h-3v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.5h-3v-11Z" />
    </svg>
  )
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M19.6 7.4a6 6 0 0 1-3.5-1.1v7.8a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v2.7a2.8 2.8 0 1 0 1.9 2.7V2h2.6a3.4 3.4 0 0 0 3.6 3v2.4Z" />
    </svg>
  )
}
