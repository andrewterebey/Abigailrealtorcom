import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/site/container'
import { PageIntroBand } from '@/components/site/page-intro-band'
import { ContactCta } from '@/components/home/contact-cta'
import { GUIDES } from '@/lib/guides'

const META_TITLE = 'Buying & Selling Guides'
const META_DESCRIPTION =
  'Home buying and selling guides from Abigail Anderson, King County real estate expert with John L. Scott in Bellevue, WA.'
const META_IMAGE = '/images/buyers-background.jpg'

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: '/guides' },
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

export default function GuidesPage() {
  return (
    <main>
      <PageIntroBand crumb="Guides" title="Buying & Selling Guides" />

      <section aria-label="Guides" className="py-16 md:py-20">
        <Container>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="group flex h-full flex-col border border-black/10 bg-white transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={guide.image}
                      alt={guide.imageAlt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[700ms] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-8">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-[26px] leading-[1.25] md:text-[30px]">
                        {guide.title}
                      </h2>
                      <ArrowUpRight
                        aria-hidden
                        className="mt-1 h-5 w-5 shrink-0 text-site-brown transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </div>
                    <p className="mt-4 font-body text-[15px] leading-[1.7] text-site-text">
                      {guide.summary}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <ContactCta />
    </main>
  )
}
