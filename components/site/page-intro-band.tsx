import Link from 'next/link'
import { Container } from '@/components/site/container'

type PageIntroBandProps = {
  /** Last breadcrumb segment, e.g. "Guides". The first is always Home. */
  crumb: string
  title: string
  subtitle?: string
}

/**
 * Photo-less page header: a cream band with a breadcrumb, a left-aligned
 * title and an optional one-line subtitle. Used by /guides and /areas (layout
 * modelled on a reference Andrew supplied, 2026-12-14 — not on the live
 * Luxury Presence site, so there is no live screenshot to diff against).
 *
 * These pages have no hero image, so their routes are listed in
 * ALWAYS_SOLID_ROUTES in site-header.tsx; the top padding here clears the
 * fixed, solid header.
 */
export function PageIntroBand({ crumb, title, subtitle }: PageIntroBandProps) {
  return (
    <section className="border-b border-black/10 bg-site-cream pt-[72px] lg:pt-[88px]">
      <Container className="py-12 md:py-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-3 font-body text-[13px] text-site-text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-site-text">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-site-text">
              {crumb}
            </li>
          </ol>
        </nav>
        <h1 className="mt-6 text-[36px] leading-[1.15] sm:text-[44px] lg:text-[54px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-4 max-w-3xl font-body text-[15px] leading-[1.7] text-site-text md:text-[16px]">
            {subtitle}
          </p>
        ) : null}
      </Container>
    </section>
  )
}
