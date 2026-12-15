'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Container } from './container'

// Routes whose top edge has no hero behind the header — they need the
// solid-white treatment from y=0 instead of transparent-over-image.
const ALWAYS_SOLID_ROUTES: ReadonlyArray<string | RegExp> = [
  '/home-search/listings',
  '/guides',
  '/areas',
]

const INLINE_LINKS = [
  { label: 'About Abigail', href: '/about' },
  { label: 'Home Search', href: '/home-search/listings' },
  { label: 'Home Valuation', href: '/home-valuation' },
  { label: 'Guides', href: '/guides' },
] as const

// Popout-only links — items already in INLINE_LINKS (About Abigail,
// Home Search, Home Valuation, Guides) are intentionally omitted to avoid duplicating
// the always-visible top nav inside the slide-out panel.
const MENU_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Properties', href: '/properties' },
  { label: 'Areas', href: '/areas' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Blog', href: '/blog' },
] as const

const RESOURCE_LINKS = [
  { label: 'Buyers', href: '/buyers' },
  { label: 'Sellers', href: '/sellers' },
  { label: 'Options', href: '/options' },
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(true)
  const lastYRef = useRef(0)
  const pathname = usePathname()
  const forceSolid = ALWAYS_SOLID_ROUTES.some((r) =>
    typeof r === 'string' ? r === pathname : r.test(pathname ?? ''),
  )

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      // Hide when scrolling down past ~120px; show on any upward scroll.
      const delta = y - lastYRef.current
      if (y < 120) setVisible(true)
      else if (delta > 6) setVisible(false)
      else if (delta < -6) setVisible(true)
      lastYRef.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Escape closes the popout. Click-outside closes via the transparent
  // backdrop rendered when `open`.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const base =
    'fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,color] duration-300 ease-out'
  const isSolid = scrolled || forceSolid
  const bg = isSolid
    ? 'border-b border-black/5 bg-white text-site-text shadow-sm'
    : 'bg-transparent text-white'
  // While the side panel is open, force the header to stay put. Because
  // the popout is a fixed-position child of `<header>`, translating the
  // header also translates the panel — we don't want that to happen
  // mid-scroll while the menu is open.
  const hidden = visible || open ? 'translate-y-0' : '-translate-y-full'

  const close = () => {
    setOpen(false)
    setResourcesOpen(false)
  }

  return (
    <header className={`${base} ${bg} ${hidden}`}>
      {/* Dark gradient backing for the transparent state so the white logo
          + nav text stay legible even when the hero behind them is light
          (e.g. the peach sunrise on Home). Fades out as you scroll into the
          solid-white scrolled state. */}
      {!isSolid ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 via-black/25 to-transparent"
        />
      ) : null}
      <Container className="relative flex items-center py-3 lg:py-4">
        <Link
          href="/"
          aria-label="Abigail Anderson — home"
          className="block shrink-0"
        >
          <Image
            src={
              isSolid
                ? '/images/home-nav-logo.jpg'
                : '/images/home-nav-logo.png'
            }
            alt="John L. Scott — Abigail Anderson"
            width={347}
            height={100}
            priority
            className={
              isSolid ? 'h-12 w-auto lg:h-14' : 'h-12 w-auto lg:h-16'
            }
          />
        </Link>

        {/* Centered primary nav — fills the space between logo and the
            hamburger so it sits visually centered in the bar like live. */}
        <nav
          aria-label="Primary quick links"
          className="hidden flex-1 items-center justify-center gap-5 lg:flex xl:gap-10"
        >
          {INLINE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap font-body text-[13px] font-bold uppercase tracking-[0.1em] transition-opacity hover:opacity-80 xl:text-[14px] xl:tracking-[0.14em] ${
                isSolid ? 'text-site-text' : 'text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className={`whitespace-nowrap font-body text-[13px] font-bold uppercase tracking-[0.1em] transition-opacity hover:opacity-80 xl:text-[14px] xl:tracking-[0.14em] ${
              isSolid ? 'text-site-text' : 'text-white'
            }`}
          >
            Let&apos;s Connect
          </Link>
        </nav>

        {/* Mobile + tablet: nav collapses, hamburger sits at far right;
            desktop: hamburger after the centered nav. */}
        <div className="ml-auto lg:ml-0">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="site-menu-popout"
            className={`p-1 transition-colors ${
              isSolid ? 'text-site-text' : 'text-white'
            }`}
          >
            <Menu className="size-7" strokeWidth={1.5} />
          </button>
        </div>
      </Container>

      {/* Transparent click-catcher: closes the popout when the user clicks
          anywhere outside it. Uses explicit h-screen/w-screen (not inset-0)
          because the header has `transition: transform`, which makes browsers
          treat it as a containing block for fixed descendants — `inset-0`
          would then collapse to the header's ~96px height instead of filling
          the viewport, and clicks below the header would slip through. */}
      {open ? (
        <div
          aria-hidden
          onClick={close}
          className="fixed left-0 top-0 z-40 h-screen w-screen bg-transparent"
        />
      ) : null}

      {/* Popout panel — slides in from the right. */}
      <div
        id="site-menu-popout"
        role="region"
        aria-label="Site navigation"
        aria-hidden={!open}
        className={`fixed right-0 top-0 z-50 flex h-screen w-full max-w-[420px] flex-col bg-white text-site-text shadow-2xl transition-transform duration-[240ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <span className="font-body text-[11px] font-bold uppercase tracking-[0.2em] text-site-text-muted">
            Menu
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
            className="p-2 text-site-text transition-colors hover:text-site-nude"
          >
            <X className="size-6" />
          </button>
        </div>

        <nav aria-label="Site" className="flex-1 overflow-y-auto py-6">
          <ul className="flex flex-col">
            {/* Guides sits in the top bar on desktop; below lg that bar is
                hidden, so it is listed here for phones and tablets. */}
            <li className="border-b border-black/10 lg:hidden">
              <Link
                href="/guides"
                onClick={close}
                tabIndex={open ? 0 : -1}
                className="block px-6 py-5 text-center font-display text-[22px] uppercase tracking-[0.04em] text-site-text transition-colors hover:text-site-nude"
              >
                Guides
              </Link>
            </li>
            {MENU_LINKS.map((link) => (
              <li key={link.href} className="border-b border-black/10">
                <Link
                  href={link.href}
                  onClick={close}
                  tabIndex={open ? 0 : -1}
                  className="block px-6 py-5 text-center font-display text-[22px] uppercase tracking-[0.04em] text-site-text transition-colors hover:text-site-nude"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="border-b border-black/10">
              <button
                type="button"
                onClick={() => setResourcesOpen((v) => !v)}
                aria-expanded={resourcesOpen}
                tabIndex={open ? 0 : -1}
                className="flex w-full items-center justify-center gap-2 px-6 py-5 font-display text-[22px] uppercase tracking-[0.04em] text-site-text transition-colors hover:text-site-nude"
              >
                Resources
                <ChevronDown
                  className={`size-5 transition-transform ${
                    resourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {resourcesOpen && (
                <ul className="bg-black/[0.03] pb-2">
                  {RESOURCE_LINKS.map((r) => (
                    <li key={r.href}>
                      <Link
                        href={r.href}
                        onClick={close}
                        tabIndex={open ? 0 : -1}
                        className="block px-6 py-3 text-center font-body text-[13px] font-bold uppercase tracking-[0.18em] text-site-text transition-colors hover:text-site-nude"
                      >
                        {r.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
