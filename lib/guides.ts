/**
 * Guides listed on /guides. For now (Andrew, 2026-12-14) there are two — the
 * existing Buyer's Guide and Seller's Guide pages. Add an entry here when a
 * new guide page exists; the index grid and the sitemap pick it up.
 *
 * `summary` is Abigail's own copy, verbatim from the guide's page
 * (content/buyers.md "Navigate the Process", content/sellers.md "List with
 * Confidence"). Don't paraphrase it.
 */
export type Guide = {
  title: string
  href: string
  image: string
  imageAlt: string
  summary: string
}

export const GUIDES: readonly Guide[] = [
  {
    title: 'Buyer’s Guide',
    href: '/buyers',
    image: '/images/buyers-image-main.jpg',
    imageAlt: 'Waterfront neighborhood at sunset',
    summary:
      'Partner with a broker who specializes in home buying, boasting a proven track record and a customized marketing plan crafted to deliver impactful results. I am dedicated to understanding your specific needs and developing a strategy that accentuates the best features of the properties you’re interested in.',
  },
  {
    title: 'Seller’s Guide',
    href: '/sellers',
    image: '/images/sellers-image-main.jpg',
    imageAlt: 'Seattle skyline at sunset',
    summary:
      'As a Certified Relocation Expert dedicated to home selling, I am committed to helping you achieve a smooth and profitable sale of your home, whether it’s around the corner or across the globe.',
  },
]
