# Changelog

Client-visible changes to abigailrealtor.com rebuild. Reverse-chronological.

Each entry should name what an Abigail-side reader would see or notice. Internal
refactors, dependency bumps, and tooling changes don't need their own entry
unless they change behavior on the site.

## Unreleased

### Added
- **Guides page (2026-12-14)** — new `/guides` page ("Buying & Selling
  Guides") listing the Buyer's Guide and Seller's Guide as cards that open
  the existing `/buyers` and `/sellers` pages. "Guides" is a new link in the
  top bar (and in the menu on phones and tablets). More guides can be added
  later; the card text is Abigail's own wording from those two pages.
- **Areas page (2026-12-14)** — new `/areas` page replacing the old
  Neighborhoods index: a card for each of the six areas with its photo, a
  one-line description, and — from the live listings feed — how many homes
  are for sale there and their price range. Each card opens the existing
  area page. The menu item "Neighborhoods" is now "Areas", and the old
  `/neighborhoods` address forwards to `/areas`. Both new pages follow a
  layout Andrew supplied as a reference, not the current live site.

### Changed
- **NWMLS listing broker attribution (2026-12-04)** — per the NWMLS
  compliance notice (rule in force since 2026-10-15), every listing now shows
  "Listing Broker: firm; broker; phone; email" instead of "Listing courtesy
  of …". It appears on every listing card, and on a listing's page under the
  main photo, directly above the "Request a Tour" button and directly above
  the "Contact Abigail" button, in bold text at least as prominent as the
  buttons, on desktop and mobile. The broker's phone and email appear once the
  next scheduled data refresh has run (they were not stored before). Sold
  listings still show the buyer brokerage.
- **Search lists active homes before sold ones (2026-12-03)** — with no
  status chosen, the home search used to mix active, pending and sold
  listings by price. It now shows every Active listing first (including
  Contingent), then Pending, then Sold. Inside each group the order is the
  same as before: homes from $900,000 up first, then the rest. Choosing a
  status in the toolbar still shows just that status.
- **Search and spotlight lead with homes around $1M (2026-12-03)** — the home
  search (`/home-search/listings`) and the homepage Spotlight Listings used to
  open on the most expensive listings ($14.95M first). They now start at
  $900,000 and go up from there, so the first pages sit around the $1M mark;
  the pricier homes follow, then the homes under $900k. No listing is hidden —
  only the order changed, and every search filter works as before. The
  spotlight is still John L. Scott listings only.
- **Warmer color palette across the public site (2026-12-03)** — a deliberate
  departure from the current Luxury Presence site's colors. The page background
  stays white; the gold accent on buttons, eyebrow
  labels, badges and progress bars is now Warm Nude `#C4A99A` (button hover:
  Deep Brown `#3D2B23`); black bands, overlays and text are Warm Black
  `#1E1A18`; secondary text is Warm Gray `#7A6F68`; Cream `#F5EFE6` is used only for the tinted form band on the
  home-valuation page. Map markers follow the
  palette: active listings white, non-active Warm Black. No copy, layout or
  legal text changed. For the handoff review: small Warm Nude labels on white
  are low-contrast — confirm with Abigail or switch them to Deep Brown.

### Added
- **Privacy Policy updates for SMS registration (2026-11-17)** — Follow Up
  Boss rejected Abigail's business registration because the footer's
  "Privacy Policy" link opened a "Coming soon" stub and the contact form's
  opt-in text had no link. Now `/privacy-policy` renders the full Privacy
  Policy / Terms of Use document, the contact, valuation and newsletter
  opt-in texts link to it, and the policy carries the reviewer's required
  wording: the sentence "Data will not be shared with third parties for
  marketing or promotional purposes" (end of Section 4) and the six-item SMS
  "Terms and Conditions" list (Section 11(VII), with Abigail's email and the
  policy link filled in). "Last Updated" moved to November 17, 2026. Nothing
  else in the legal text changed.
  - Follow-up the same day: the form consent text is Follow Up Boss's own
    approved example word for word ("I agree to be contacted by Abigail
    Anderson, John L. Scott Real Estate via call, email, and text…"), with
    the linked Privacy Policy. A brief "By submitting this form…" rewrite
    was reverted because FUB rejects forms where SMS opt-in is required to
    submit. Section 4 also gained "Data will not be sold to third parties.
    We do not sell phone numbers." per FUB's privacy-policy article.
- **Admin dashboard (rough draft)** at `/admin` — a Luxury Presence-style
  control panel so Abigail can eventually manage the site herself: Dashboard
  (live counts), Content → Blog Posts (table + LP-style Edit Post screen) and
  Testimonials, Leads (layout preview with sample rows), Listings (read-only
  feed browser with sync status; MLS data stays uneditable per NWMLS rules),
  and Analytics (layout; awaits an analytics provider). Draft only: nothing
  persists yet and there is no login — Supabase Auth + storage are the next
  phase, and the route must not ship publicly before auth lands. Not indexed
  (`robots.txt` + noindex). Design: docs/superpowers/specs/2026-08-25-admin-page-design.md.
  - 2026-11-05: sidebar pruned to Dashboard, Leads, Listings, Content (Blog
    Posts, Testimonials, Neighborhoods) and Analytics — the Luxury Presence
    sections this site has no use for are gone (review and plan:
    docs/superpowers/specs/2026-11-05-admin-dashboard-plan.md). Listings now
    shows the database's data-as-of stamp with a feed-health card. The blog
    editor works as a front end: fields, markdown with live preview rendered
    like the public post, image picker, title search on the list, and
    "Save draft" to this browser only; Publish waits for the Supabase phase.
  - 2026-11-11: **the admin now requires a sign-in.** Every `/admin` page
    (and `/api/admin/*`) is behind Supabase Auth — email and password,
    accepted only for the two addresses on the `ADMIN_EMAILS` allowlist;
    any other account, even a valid Supabase one, is signed out and refused.
    Login at `/admin/login`, "Forgot your password?" emails a reset link, and
    the sidebar footer has sign out. Accounts are created by hand in the
    Supabase dashboard (public sign-ups off). Login attempts are rate
    limited per IP. This lifts the "no login" blocker above; what remains
    before `/admin` can ship is the data layer (nothing persists yet).
- **Properties page shows homes for sale (2026-11-05).** The main grid on
  /properties is now "Real Estate for Sale": active John L. Scott listings
  between $800,000 and $2,000,000, cheapest first (new `sort` option on
  `/api/listings`). Sold listings remain at /properties/sold.
- **Home valuation requests work end to end.** The address pill on
  /home-valuation carries the address into a valuation request form on the
  same page. Message is optional on that form.
- **Form submissions arrive in Netlify (2026-11-14).** Every contact,
  valuation and newsletter submission is stored under Forms in the Netlify
  dashboard, one inbox per form, and Netlify can email Abigail for each one
  (Site configuration → Forms → Form notifications). Replaces the earlier
  plan to email through Resend, which is dropped. (Same day: the first
  version posted from the server and Netlify never recorded it; the browser
  now posts directly, per Netlify's guidance.)
- **Real REALTOR® and Equal Housing Opportunity marks** in the footer, drawn
  as inline SVG in place of the text placeholders.
- **Home search opens on King County** instead of the whole state when no
  filters are set.
- **Real NWMLS listings replace the demo feed (2026-10-09).** The site now
  serves the production MLS Grid feed instead of demo data: every NWMLS
  listing that came on market in the last 30 days (Active, Contingent,
  Pending, statewide) with up to eight photos each, plus listings that sold
  in the last 30 days with their primary photo. The window rolls forward
  automatically — listings are refreshed twice a day (6 AM and 6 PM Pacific),
  new ones appear and older ones drop off, and their photos are removed from
  our storage. Listings are read from our own database rather than a bundled
  file. Because the feed is limited by date, the search page carries the MLS
  Grid-required notice "Some IDX listings have been excluded from this
  website." 

### Fixed
- **Maps show imagery again.** CARTO began requiring an API key for its
  basemap tiles, so every map on the site (home search results, neighborhood
  pages) had rendered "API KEY REQUIRED" placeholder tiles. The map now uses
  a CARTO key when one is configured and otherwise falls back to
  OpenStreetMap's standard tiles, so it is never blank.
- CDOM now displays NWMLS's prescribed calculation (idx@nwmls.com,
  2026-08-11) instead of the raw feed field: for on-market (Active /
  Contingent) listings the days elapsed since the listing's last
  originating-system update are added to the feed's CumulativeDaysOnMarket
  (`Today − OriginatingSystemModificationTimestamp + CumulativeDaysOnMarket`).
  Pending listings show the stored value unchanged (NWMLS: CDOM is not
  calculated while pending) and sold listings show the stored value as
  final.
- Vacant-land listing pages no longer error. Eight demo-feed listings carry
  `YearBuilt: 0` (no structure), which failed the API's response validation
  and returned an error page for those listings' details. Invalid years are
  now omitted and the page shows "—" for Year Built.
- **Initial photo replication complete (2026-08-07):** 12,863 of the demo
  feed's 12,877 listings display complete galleries from our own storage;
  the only exceptions are 9 listings whose photos NWMLS flags require
  suppressing and 5 listings with no photos in the feed. Scheduled syncs
  keep galleries current going forward.
- NWMLS review 2026-07-21, all four reviewer items:
  - **Full photo galleries for every listing** (items #2–#3: single photo per
    listing; sold listings without photos). The staging site now runs the
    production media process instead of a bounded demo sample: a scheduled
    sync (GitHub Actions, every 12h) replicates **all photos for all ~12.9k
    listings** from the MLS Grid feed into our own storage (Supabase Storage
    bucket — MLS Grid media is never hot-linked), publishes the listing
    snapshot alongside, and triggers a site rebuild. Uploads are incremental
    (a manifest of already-replicated photos is kept in the bucket), so each
    scheduled run only fetches what's new, staying inside MLS Grid's 2 req/s
    media throttle. A one-time backfill of the full demo feed's photo set is
    in progress; property pages show complete galleries — including sold
    listings — as it lands.
  - **Days-on-market labeled as CDOM** (reviewer item). Listing cards and the
    detail page now label the days-on-market figure "CDOM" — the displayed
    value is the feed's CumulativeDaysOnMarket, and NWMLS requires CDOM
    labeling when days-on-market is shown.
  - **/properties Featured + Sold sections restricted to own brokerage**
    (reviewer item). The homepage spotlight's "View All" leads to
    `/properties`, whose Featured Listings and Recently Sold sections now
    show only John L. Scott, Inc. listings, matching the spotlight rule —
    other member firms' listings may not be featured there. General IDX
    search is unaffected.
- NWMLS review 2026-07-13, reviewer items #1 and #4:
  - **Active search & Contingent listings** (item #1). The search status filter
    chip is now labeled **"Active"** (NWMLS terminology, was "For Sale") and an
    Active search verifiably includes Contingent listings — NWMLS considers
    them still for sale. The API already returned them (2,266 for-sale + 32
    contingent in the demo feed); the placeholder provider missed that rule, so
    both providers now share one filter predicate (`lib/idx/filter.ts`) and
    `scripts/verify-idx-filters.ts` asserts contingent inclusion for both. One
    placeholder listing was made Contingent so the un-licensed preview
    exercises the same path.
  - **Spotlight restricted to own brokerage** (item #4). The homepage
    "Featured Listings / Spotlight Listings" section now shows only
    **John L. Scott, Inc.** listings (the licensed member firm) instead of any
    firm's — NWMLS allows a member to feature only their own brokerage's
    listings. Implemented as a new `brokerage` filter across the IDX contract
    (exact member-firm match, punctuation-insensitive, so franchise offices
    like "John L. Scott Everett" — separate member firms — stay excluded);
    the spotlight applies it whenever the licensed feed is active. Reviewer
    items #2 and #3 (single photo per listing; sold listings without photos)
    are staging-demo media limits, answered by email — production syncs full
    galleries for all listings.
- IDX search now genuinely filters by City and ZIP (NWMLS review, 2026-07-06,
  reviewer item #1). The search box previously only recognized six hardcoded
  city names left over from placeholder data — typing any other city (347 of
  the demo feed's 353) or any ZIP code silently cleared the filter and kept
  showing all ~12.9k listings. The free-text search now passes any city name
  through to the API (case-insensitive match; an unmatched name correctly
  returns 0 results), and a 5-digit entry (with optional ZIP+4) filters by
  ZIP — a new `zip` filter added across the IDX contract (`ListingFilter`,
  query schema, both providers). Chip filters (status, price, beds, baths,
  type) compose with the city/ZIP filter, and `scripts/verify-idx-filters.ts`
  now asserts the filtering behavior for both providers. The home-page hero
  search box had the same defect — it forwarded a `q` parameter the search
  page never read, so hero searches showed all listings; it now maps the
  typed text onto the same city/ZIP filters.
- Removed the "Some IDX listings have been excluded from this website"
  disclosure from search results (NWMLS review, 2026-07-06, reviewer item #2):
  NWMLS clarified that because the site does not limit listings based on
  objective search criteria — it displays the entire IDX feed — the exclusion
  disclaimer does not apply and should not be displayed. The "Listings courtesy
  of the Northwest Multiple Listing Service, as distributed by MLS GRID"
  attribution stays.
- IDX compliance hardening (NWMLS review, 2026-06-22) — three reviewer items:
  - **Show all demo data.** The IDX search now paginates at **75 listings per
    page** with full prev/next page navigation reaching **every** listing in the
    demo feed (~12.9k), replacing the "Load more" control that capped the
    reachable set at 2,500. Each rendered page stays well under MLS Grid IDX
    Rule 26's 2,500-per-response ceiling, so the full feed is accessible for
    NWMLS review (reviewer item #1). The results map updates per page (it pins
    only the current page's mappable listings).
  - **Exclusion disclosure.** The "Some IDX listings have been excluded from
    this website" notice on search results now spells out specifically what IS
    shown (active, contingent, pending, sold residential listings authorized for
    IDX) and what is excluded (seller internet-display opt-outs, broker/VOW-only
    records, NWMLS-ineligible statuses, withheld addresses), matching the actual
    suppression rules in `lib/idx/mlsgrid-map.ts` (reviewer item #2).
  - **Attribution font size.** Listing- and buyer-firm attribution on listing
    cards now renders at 15px (was 13px), at or above the property-detail text,
    per MLS Grid IDX Rule 22 / NWMLS ("at least equal to the font size used to
    describe the property") (reviewer item #3).
- IDX compliance hardening (NWMLS audit, 2026-06-15):
  - Listing-detail photos now display the **entire** image white-padded
    (`object-contain` on white) instead of cropped, so the full NWMLS watermark
    is always visible (NWMLS IDX Guidance §1).
  - Search results now page in via a "Load more" control up to 2,500 listings,
    instead of being capped at the first 50 (MLS Grid IDX Rule 26).
  - Added the required non-consumer-use notice ("Any use or search of the
    listing data on this website other than by a consumer looking to purchase
    real estate is prohibited.") to the IDX footer (MLS Grid IDX Rule 29).
- Listing detail (NWMLS compliance, 2026-06-15 audit): the NWMLS source-
  attribution line ("Listings courtesy of the Northwest Multiple Listing
  Service, as distributed by MLS GRID") now renders at the property-description
  size (15/16px) instead of 14px, per NWMLS Data Use Policy §E.3 (attribution
  type size must be at least as large as the type used to describe the property).
- IDX demo data ingest (NWMLS compliance, 2026-06-15 review item #1): the sync
  now ingests the **entire** NWMLS demo feed's listing data (~12.9k listings,
  paging every `@odata.nextLink` page) instead of a 75-listing sample, so every
  listing's MLS fields are accessible for review. Photo downloads are bounded
  (`MLSGRID_MEDIA_MAX_LISTINGS`, default 150) because MLS Grid throttles media to
  ≤2 req/s and downloading all ~13k would exceed the build window; listings
  without downloaded photos keep their data and show a placeholder, and
  photo-bearing listings sort first so default views stay populated. Also
  de-dups records that map to the same MLS number (was causing a duplicate React
  key).
- IDX search results (NWMLS compliance, 2026-06-15 review): the "Some IDX
  listings have been excluded from this website" notice now carries a
  plain-language explanation of which listings are shown and why some are
  excluded (seller opt-out, NWMLS-ineligible status, or not authorized for IDX
  distribution). NWMLS flagged the bare sentence as insufficient disclosure
  (MLS Grid IDX Rule 9).
- Listing brokerage attribution font size (NWMLS compliance, 2026-06-15 review):
  the "Listing courtesy of …" line on the listing-detail page — and, for sold
  listings, the "· Buyer brokerage: …" cooperating-firm name shown adjacent to
  the photos — now renders at the property-description size (15/16px) instead of
  12px, and the listing-card attribution at 13px, to meet NWMLS's "typeface not
  smaller than the median used in the display of listing data" rule (Rule 22).
- Listing detail (NWMLS IDX compliance, per idx@nwmls.com review): the
  full-bleed photo hero is kept (matches abigailrealtor.com), but the crop is
  now anchored to the **bottom-right** so the NWMLS watermark baked into each
  feed photo stays visible on the main image and the gallery thumbnails — the
  IDX Guidance requires the watermark visible on all property displays except
  search-results thumbnails, and the old centered cover-crop clipped it off.
  The listing-firm attribution ("Listing courtesy of …") now sits immediately
  beneath the main photo, adjacent to it, while the NWMLS source line stays
  next to the property details. Required to clear the two issues NWMLS flagged
  before resubmitting the staging site for review.
- Listing detail gallery: removed the 4px black gap between thumbnail
  tiles so the four gallery frames read as a single continuous strip
  instead of cards floating on a black background.

### Changed
- All 12 placeholder listings now read as obviously fake. Addresses are
  scrubbed to fictional streets ("100 Placeholder Lane", "200 Sample
  Avenue", "300 Demo Drive", etc.) while keeping the real King County
  cities and ZIPs so the city/zip filters still work. Descriptions
  collapsed to a single line ("This is a placeholder listing — real
  property details will appear here once the IDX integration is live.")
  and feature bullets are now generic `Placeholder feature 1…7`. Listing
  photos under `/public/listings/` switched from Unsplash JPGs to flat
  gray SVGs labeled `PLACEHOLDER LISTING #01 / PRIMARY`, with `FRAME A/B/C`
  variants for the gallery thumbnails — no real-looking photography is
  shipped while we wait on a real IDX provider. New
  `scripts/generate-listing-placeholders.ts` regenerates the SVG set;
  `next.config.ts` opts in to `dangerouslyAllowSVG` so `next/image` can
  serve them. The defensive image-URL filter in `listing-detail.tsx` is
  removed now that every referenced frame exists on disk.
- `/neighborhoods/[slug]` detail pages rebuilt to match the live site:
  full-bleed aerial hero with centered uppercase city name, a new
  `Property Listings` section that fetches up to 8 active listings via
  `/api/listings?city=<name>&status=for-sale&limit=8` and renders them as a
  4-up grid with a gold "View More <City> Homes" CTA linking to the Home
  Search page, an "About / Overview" block with a 4-row quick-facts
  sidebar, a dark-band "Around <City>, WA" section with three gold score
  tiles (Walking / Bike / Transit) plus a Points of Interest intro and
  category chips (static — the live Yelp embed is out of scope; see
  TODO.md), and a Demographics & Employment block with horizontal gold
  progress bars for both Age Group and Education Level rows. Schools and
  the map-widget H2 sections are now suppressed to match the live
  structure; the static placeholder map remains pending Leaflet wiring.
  New reusable `ScoreCard` and `StatBar` components live under
  `components/neighborhood/`. The markdown list parser in
  `lib/neighborhoods.ts` now merges continuation lines into list items so
  the `- <Label>\n<count> (<pct>%)` Education rows parse correctly.

### SEO
- `/sitemap.xml` and `/robots.txt` now served from `app/sitemap.ts` and
  `app/robots.ts`. Sitemap covers the 11 top-level pages, 6 neighborhood
  detail pages, 4 blog posts, every placeholder property listing (pulled at
  build time from the IDX provider), and the 3 legal pages. Base URL reads
  from `NEXT_PUBLIC_SITE_URL` with a fallback to `https://abigailrealtor.com`.
- Added `alternates.canonical`, `openGraph`, and `twitter` metadata to every
  sub-page metadata export (about, buyers, sellers, options, home-valuation,
  testimonials, contact, neighborhoods index, blog index,
  terms-and-conditions, privacy-policy). OG images use each page's hero
  background where available (`{page}-background.jpg`) and fall back to
  `home-portrait-main.jpg` for pages without one — gap tracked in TODO.md.

### Changed
- Contact API (`/api/contact`) is now rate-limited to 5 submissions per
  10 minutes per IP and rejects any payload larger than 16 KB before
  parsing, so the form can't be used as a spam relay once Resend is wired
  up. Backed by a new in-memory token-bucket helper in `lib/rate-limit.ts`;
  a comment flags that multi-instance deployments will need a shared store.
- `InquiryForm` now uses native browser validation (dropped `noValidate`)
  so empty required fields are caught in the browser instead of
  round-tripping to the server for a 400.
- Listing-detail gallery thumbnails now carry descriptive alt text
  (`"<address> — photo N"`) for screen-reader users. Applies on every
  `/properties/[slug]` page once real IDX data surfaces the secondary
  images on disk.
- `lib/blog.ts`: consolidated the slug → title fallback onto the single
  `BLOG_POSTS` source of truth (added a `title` field to each entry and
  removed the duplicated map).
- Footer social-link row is hidden by default. The four icons pointed at
  `href="#"` (dead keyboard-tab targets) pending real URLs from Abigail.
  Set `NEXT_PUBLIC_SHOW_SOCIALS=true` to show them.

### Fixed
- `/home-search` no longer 404s — the bare route now redirects to
  `/home-search/listings`, matching where the site nav already points.
- `/dmca-notice` now renders from the verbatim `/content/legal/dmca-notice.md`
  source via the shared `LegalBody` component, instead of hand-re-keyed JSX
  that had collapsed whitespace and reformatted the original copy.
- `/neighborhoods/[unknown-slug]` now returns a `"Neighborhood not found"`
  page title alongside the 404 instead of an empty metadata object.

### Added
- Home page `RealEstateAgent` and `LocalBusiness` JSON-LD (CLAUDE.md §10).
  New `/lib/structured-data.ts` centralises the schema so future pages can
  reuse the agent/business shapes. `priceRange` and `openingHours` are
  placeholders pending Abigail's confirmation (see TODO.md).
- Home page SEO metadata: page-specific `title`, `description`, canonical,
  `openGraph` (with the 1200x1200 portrait), and `twitter` card image.

### Added
- Sub-pages: About Abigail, Buyer's Guide, Seller's Guide, Option Services,
  Home Valuation, Testimonials, and Contact. Copy is pulled verbatim from the
  corresponding markdown in `/content/`. All pages reuse the shared
  `Container`/`Section`/`ContactCta` primitives plus a new shared `PageHero`
  banner. Buyers/Sellers/Options/Contact/Home-Valuation render a shared
  `InquiryForm` that posts to `/api/contact` (dev logs to console; Resend
  wiring still pending `RESEND_API_KEY`). Home Valuation reproduces the
  live site's FAQ tiles, CMA vs. appraisal side-by-side, and "Why Is a
  Valuation Important?" grid; the instant-estimate widget on the live site is
  3rd-party and is stubbed as a form anchor in this build (open question in
  TODO.md — Home valuation provider). Contact page is a 2-column
  form/info layout with no "Ready to Begin" CTA (the whole page is contact).
- Ad-hoc `scripts/diff-page.ts` helper for capturing local screenshots of an
  arbitrary path at one or more viewports (used to eyeball new sub-pages
  against `/screenshots/live/`).
- Properties & Home Search: `/properties` renders a 3-column grid of all
  active, pending, and sold listings with status badges, a hero banner, and
  prev/next pagination (12 per page); `/properties/[slug]` renders a detail
  page with full-bleed hero, beds/baths/sqft/year band, description, feature
  list, sticky price sidebar with a "Request a Tour" CTA, and JSON-LD
  `Residence` schema for SEO (unknown slugs return 404); `/home-search/listings`
  provides URL-synced filters (city, min/max price, min beds, min baths, type,
  status) that refresh the results grid without a full page reload. The home
  page Spotlight section and every listing page now share a single
  `ListingCard` component.
- Blog section: `/blog` index with a 2-column grid of the four captured posts,
  each linking through to a full post-detail page (`/blog/[slug]`). Post copy
  is rendered verbatim from `/content/blog/*.md`.
- Legal pages: `/dmca-notice` (DMCA takedown + counter-notification
  instructions, verbatim), `/terms-and-conditions` (full Privacy Policy /
  Terms of Use document, verbatim), and `/privacy-policy` (short stub that
  points at the canonical Privacy Policy; pending a client decision — see
  TODO.md).
- Neighborhoods section: `/neighborhoods` index page with a 6-card grid
  (Bellevue, Seattle, Newcastle, Eastside, Shoreline, Renton) and a full
  `/neighborhoods/[slug]` detail route for each. Detail pages render the
  neighborhood overview, demographics, "Around", schools, and
  "Explore Other Neighborhoods" sections driven verbatim from
  `/content/neighborhoods/<slug>.md`, with a static map placeholder
  (Leaflet wiring tracked in TODO.md).
- Initial project scaffold (Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui).
- IDX fake API layer at `/api/listings` and `/api/listings/[id]` backed by 12
  King County placeholder listings.
- NWMLS/IDX disclaimer captured verbatim from the live site footer.
- `npm run capture-live` script for refreshing live-site reference screenshots
  at the three design viewports (1440, 768, 375).
