# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Instructions for Claude Code when working in this repo. Read this in full at the start of every session.

---

## 1. Project Overview

This is a **client project for Abigail Anderson** — a pixel-accurate, from-scratch rebuild of her current site **https://abigailrealtor.com**. She's a King County, WA real estate agent (John L. Scott). Her current site is on Luxury Presence's platform; we're rebuilding it on our own stack so she owns the code and we can customize freely.

**Visual target: ≥95% parity with the live site at desktop, tablet, and mobile viewports.**

All MLS/IDX data on the live site is replaced with placeholder data wired through a fake API layer that mirrors a real IDX provider's contract (see §7).

### 1.0 Session-start checklist

Before starting any task:

1. Skim **`TODO.md`** — canonical build-order checklist, per-page status, and open questions.
2. Skim **`CHANGELOG.md`** — what's already shipped and the running handoff agenda.
3. Skim **this file** — workflow rules, IDX contract, branding constraints.
4. Verify the Playwright MCP is registered: `claude mcp list` should include `playwright`. If missing, **stop and tell me** before any UI work (install instructions in §5.1).
5. Confirm `npm run dev` is running on `http://localhost:3000` before taking local screenshots.

### 1.1 Client context — read this

- **All content, branding, copy, headshots, and photos on the live site are Abigail's intellectual property.** We keep them as-is. Download and reuse them locally. No find-and-replace pass at the end — this IS the real branding.
- **Do not modify the live production site** (`abigailrealtor.com`). It is still live on Luxury Presence during this build.
- **Production contact form and phone number are live.** During development, the contact form posts to a dummy endpoint (see §7 setup). Never submit test forms to her real phone/email. Click-to-call links render but are not to be tested against her real number.
- **The NWMLS / IDX disclaimer text at the footer is legally required** and must be kept verbatim (see `/content/legal/idx-disclaimer.md`).
- **Before go-live**, a handoff review with Abigail is required covering: contact form destination, Instagram handle, Calendly/booking URL if any, and confirmation that all photos of her are approved for continued use.

---

## 2. Tech Stack

| Layer            | Choice                                      | Why                                                                 |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------- |
| Framework        | **Next.js 15 (App Router) + TypeScript**    | SEO-critical for a realtor site; built-in image opt; Netlify-ready  |
| Styling          | **Tailwind CSS v4**                         | Fast iteration; utility-first matches the screenshot-driven workflow |
| UI primitives    | **shadcn/ui** + **@base-ui/react**          | shadcn for common forms; Base UI for unstyled a11y primitives       |
| Icons            | **lucide-react**                            |                                                                     |
| Forms            | Netlify Forms via `/api/contact`             | Submissions land in the Netlify dashboard inbox; no email provider (Resend dropped 2026-11-14) |
| Maps             | **Leaflet** + CARTO Voyager raster tiles (OSM data); OSM standard tiles as keyless fallback | Free: CARTO's commercial tier allows 1M req/month with a key (`NEXT_PUBLIC_CARTO_API_KEY`); keyless CARTO returns watermark tiles since 2026-09 |
| Animations       | `tw-animate-css` (installed); Framer Motion (not yet installed) | `tw-animate-css` is the present animation utility; add Framer Motion only if needed to match live site transitions (ask first) |
| Hosting          | **Netlify**                                 | Same pipeline as other Terebey projects                             |
| Analytics        | Plausible (placeholder; swap later)         |                                                                     |

If you ever feel tempted to add a dependency, stop and ask first.

---

## 3. Repository Layout

Imports use the `@/*` alias mapped to the repo root (configured in
`tsconfig.json`), e.g. `import { provider } from '@/lib/idx'`. Prefer it over
deep relative paths.

```
/
├─ CLAUDE.md                    ← this file
├─ app/
│  ├─ layout.tsx                ← root layout: nav, footer, fonts
│  ├─ page.tsx                  ← home
│  ├─ about/page.tsx
│  ├─ properties/
│  │  ├─ page.tsx               ← listings grid → GET /api/listings
│  │  ├─ sale/page.tsx          ← for-sale filter view
│  │  ├─ sold/page.tsx          ← sold filter view
│  │  └─ [slug]/page.tsx        ← listing detail → GET /api/listings/[id]
│  ├─ home-search/
│  │  ├─ page.tsx               ← redirects to /home-search/listings
│  │  └─ listings/page.tsx      ← IDX search UI, URL-synced filters
│  ├─ home-valuation/page.tsx
│  ├─ areas/page.tsx            ← index of the six areas (cards + live for-sale count / price range);
│  │                              replaced the /neighborhoods index, which now redirects here (next.config.ts)
│  ├─ guides/page.tsx           ← "Buying & Selling Guides" index; entries in lib/guides.ts
│  ├─ neighborhoods/[slug]/page.tsx  ← area detail pages (URLs unchanged)
│  ├─ {testimonials, buyers, sellers, options, contact}/page.tsx
│  ├─ blog/{page.tsx, [slug]/page.tsx}
│  ├─ {privacy-policy, terms-and-conditions, dmca-notice}/page.tsx
│  ├─ sitemap.ts                ← Next.js metadata route → /sitemap.xml
│  ├─ robots.ts                 ← Next.js metadata route → /robots.txt
│  └─ api/
│     ├─ listings/{route.ts, [id]/route.ts}
│     └─ contact/route.ts       ← POST; rate-limited (see §7.10)
├─ components/
│  ├─ nav/                      ← (empty placeholder; header/nav/mega-menu/drawer live in site/site-header.tsx)
│  ├─ home/                     ← hero, intro-band, get-to-know, cta-tiles, testimonials, neighborhoods-carousel, spotlight-listings, spotlight-carousel, newsletter, contact-cta
│  ├─ listings/                 ← listing-card, listing-grid, listing-detail, idx-search-toolbar, listings-map, home-search-client
│  ├─ neighborhood/             ← score-card, stat-bar (detail-page widgets)
│  ├─ site/                     ← site-header (nav + mega menu + mobile drawer), site-footer, footer-mls-grid, page-hero, legal-body, container, section, section-pill-badge
│  ├─ forms/                    ← inquiry-form
│  └─ ui/                       ← shadcn primitives (button)
├─ lib/
│  ├─ idx/                      ← provider.ts (contract), index.ts (env-selected active provider),
│  │                              filter.ts (shared filter predicate), placeholder-provider.ts,
│  │                              mlsgrid-provider.ts, mlsgrid-map.ts
│  ├─ cdom.ts                   ← NWMLS-prescribed display-CDOM calculation (see §7.11)
│  ├─ schemas.ts                ← Zod schemas for API boundary validation
│  ├─ structured-data.ts        ← JSON-LD builders (RealEstateAgent, LocalBusiness, Residence)
│  ├─ rate-limit.ts             ← in-memory token-bucket for /api/contact
│  ├─ blog.ts                   ← BLOG_POSTS + minimal md→JSX renderer
│  ├─ neighborhoods.ts          ← neighborhood md loader + parser
│  ├─ legal.ts / legal-content.ts
│  └─ utils.ts
├─ types/
│  └─ listing.ts                ← shared TS types
├─ content/                     ← verbatim copy pulled from the live site
│  ├─ home.md, about.md, buyers.md, sellers.md, options.md, contact.md,
│  │  home-valuation.md, neighborhoods.md
│  ├─ testimonials.json
│  ├─ blog/*.md                 ← blog post copy (rendered via lib/blog.ts)
│  ├─ legal/
│  │  ├─ idx-disclaimer.md      ← VERBATIM, legally required
│  │  ├─ dmca-notice.md, terms-and-conditions.md ← verbatim legal copy (rendered via lib/legal-content.ts)
│  │  ├─ nwmls-idx-vendor-requirements.md ← distilled NWMLS / MLS Grid rules (the in-repo reference)
│  │  └─ nwmls/                 ← source PDFs — GITIGNORED (sensitive vendor docs, kept locally; may be absent on a fresh clone)
│  └─ neighborhoods/*.md
├─ data/
│  ├─ listings.json             ← placeholder IDX data (never imported from UI)
│  └─ mlsgrid-snapshot.json         ← gitignored MLS Grid snapshot built by `npm run sync:idx` (read by MLSGridProvider)
│                                  (neighborhood data is NOT here — it lives in content/neighborhoods/*.md via lib/neighborhoods.ts)
├─ public/
│  ├─ images/                   ← assets downloaded from live site
│  └─ listings/                 ← placeholder listing photos
├─ screenshots/
│  ├─ live/                     ← committed reference screenshots
│  └─ local/                    ← gitignored, regenerated every run
├─ scripts/
│  ├─ capture-live.ts           ← refresh /screenshots/live from the real site
│  ├─ capture-refs.ts           ← capture specific reference frames
│  ├─ diff-page.ts              ← capture any local path at the three viewports
│  ├─ diff-home.ts, diff-listings.ts, diff-neighborhoods.ts, diff-bellevue.ts
│  ├─ diff-dom.ts               ← DOM-structure diff between live and local
│  ├─ download-assets.ts        ← pull images/video from live site into /public
│  ├─ extract-content.ts        ← scrape verbatim copy from live into /content
│  ├─ generate-listing-placeholders.ts ← regenerate /public/listings SVG stand-ins
│  ├─ sync-idx.ts               ← replicate MLS Grid feed → data/mlsgrid-snapshot.json + public/idx (npm run sync:idx)
│  │                              (in remote-media mode → Supabase Storage instead; see §7.7)
│  ├─ fetch-snapshot.ts         ← download the published snapshot from Supabase Storage (npm run fetch:snapshot)
│  ├─ db.ts                     ← Supabase Postgres upsert helper (PostgREST via fetch, no SDK)
│  ├─ load-db.ts                ← load snapshot → Supabase `listings` table, with reconcile (npm run db:load)
│  ├─ load-env.ts               ← shared .env.local loader for the tsx scripts
│  └─ verify-idx-filters.ts     ← asserts both providers filter by city/ZIP (npx tsx scripts/verify-idx-filters.ts)
├─ .github/workflows/
│  └─ sync-idx.yml              ← scheduled replication (every 3h; Rule 11 minimum is 12h): sync:idx in remote-media mode
│                                  → Supabase, then a Netlify build-hook rebuild (see §7.7)
├─ .media-mirror/               ← GITIGNORED local mirror of the Supabase media bucket (~29GB licensed
│                                  media; layout is <id>/NN.jpg with no idx/ prefix — don't "fix" it)
└─ .claude/
   └─ settings.local.json       ← local Claude Code settings. The Playwright MCP is
                                   registered separately via `claude mcp add` (project scope; see §5.1)
```

---

## 4. Development Commands

```bash
npm run dev          # Next dev server at http://localhost:3000 (turbopack)
npm run build        # production build (turbopack)
npm run start        # serve production build locally
npm run lint         # eslint && tsc --noEmit  (lint + strict typecheck)
npm run capture-live # refresh /screenshots/live from the real site
npm run sync:idx     # replicate MLS Grid feed → data/mlsgrid-snapshot.json + public/idx/
                     # (with SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set: remote-media
                     #  mode — media + snapshot go to Supabase Storage, DB is upserted)
npm run fetch:snapshot # download the published snapshot from the Supabase bucket → data/
npm run db:load      # load data/mlsgrid-snapshot.json → Supabase `listings` table (reconciles:
                     # deletes DB rows absent from the snapshot — only run with a FULL snapshot)
```

Both `dev` and `build` use **Turbopack** (`next dev --turbopack` /
`next build --turbopack`), not Webpack. If you hit a build issue that looks
loader- or plugin-related, check whether the advice you're following assumes
Webpack — Turbopack handles a few things differently (e.g., custom webpack
config in `next.config.ts` is ignored).

These are the only scripts in `package.json`. **No test runner is installed** —
`npm test` and `npm run test:idx` (referenced in §7.6) will fail until the
contract suite lands. Run `npm run lint` before declaring any task done; it's
the only automated correctness check we have.

Ad-hoc scripts (run with `tsx scripts/<name>.ts`) live in `/scripts/` — see the
layout in §3.

Env vars:

| Var                          | When                                                      |
| ---------------------------- | --------------------------------------------------------- |
| *(contact forms)*            | No env needed. The browser posts each submission to `/api/contact` (validation + rate limit) and then, in production builds, to Netlify Forms via `lib/netlify-forms.ts` — the forms are declared statically in `public/__forms.html`, one per intent (contact, valuation, newsletter), because Netlify only detects forms in built HTML. Never forward from the route handler: a Netlify Function has no `NETLIFY` flag at runtime (only `URL`, `SITE_NAME`, `SITE_ID`) and submissions from functions are not recorded. Form detection must be enabled in the Netlify dashboard (Site configuration → Forms) before the build, and notifications set there. Off Netlify the submission is logged only. |
| `NEXT_PUBLIC_SITE_URL`       | Base URL for `sitemap.xml` / canonicals. Falls back to `https://abigailrealtor.com`. |
| `NEXT_PUBLIC_SHOW_SOCIALS`   | Set to `true` to show the footer social-icon row. Hidden by default until real URLs land. |
| `MLSGRID_TOKEN`              | MLS Grid OAuth2 token (server-only secret). **Set → site serves the synced NWMLS feed via `MLSGridProvider`; unset → `PlaceholderProvider` with NWMLS branding off.** Use the DEMO token for staging. |
| `MLSGRID_API_BASE`           | MLS Grid API base. **Demo data lives at `https://api-demo.mlsgrid.com/v2`**; production is `https://api.mlsgrid.com/v2` (the default). |
| `MLSGRID_ORIGINATING_SYSTEM` | NWMLS `OriginatingSystemName` filter — `nwmls` (default). |
| `NEXT_PUBLIC_IDX_NWMLS`      | `true` to show NWMLS attribution/disclaimers in the UI. Set on the IDX (demo/prod) site. |
| `NEXT_PUBLIC_NOINDEX`        | `true` on staging/review deploys → `robots.txt` blocks indexing. |
| `SUPABASE_URL`               | Supabase project URL. With `SUPABASE_SERVICE_ROLE_KEY` also set, `sync:idx` runs in **remote-media mode** (§7.7). Netlify only needs `SUPABASE_URL` (public bucket read for `fetch:snapshot`). |
| `SUPABASE_SERVICE_ROLE_KEY`  | Server-only secret for Storage/DB writes (sync, `db:load`). **Never give this to Netlify** — builds only read. |
| `SUPABASE_MEDIA_BUCKET`      | Storage bucket name; default `idx-media`. |
| `SUPABASE_ANON_KEY`          | Publishable/anon key. With `MLSGRID_TOKEN` + `SUPABASE_URL` also set, the site serves listings from the Postgres `listings` table (`SupabaseProvider`) instead of the snapshot file — this is the production mode. Server-only. |
| `ADMIN_EMAILS`               | Comma-separated allowlist for the admin sign-in (`/admin`, `middleware.ts`). Supabase Auth (email + password, via `SUPABASE_URL` + `SUPABASE_ANON_KEY`) authenticates; only sessions whose email is listed here get in — anything else is signed out. Accounts are created by hand in the Supabase dashboard (sign-ups off). Password-reset links return to `<site>/admin/auth/confirm`, which must be in Supabase → Authentication → URL Configuration → Redirect URLs. |
| `NEXT_PUBLIC_IDX_LIMITED`    | `true` whenever the displayed feed is limited by objective criteria (production: sold listings are a rolling window) → renders the MLS Grid IDX Rule 9 disclosure "Some IDX listings have been excluded from this website." on the search page. Must be off when the entire feed is shown (NWMLS reviewer, 2026-07-06). |
| `NEXT_PUBLIC_CARTO_API_KEY` | CARTO basemap key for the Leaflet maps. Since 2026-09 keyless CARTO tiles render as an "API KEY REQUIRED" watermark. Free commercial tier (1M req/month) at https://carto.com/basemaps/apikey. Unset → OpenStreetMap standard tiles (best-effort, no SLA; fine for dev). Two keys exist: the website-restricted key (abigailrealtor.com + Netlify domain) goes on Netlify; the localhost-restricted "Local development" key goes in `.env.local` — CARTO rejects a key used from a host not on its list. |
| `MLSGRID_STATUSES` / `MLSGRID_CLOSED_DAYS` / `MLSGRID_SOLD_MAX_PHOTOS` | Production sync scope — see "Production feed" below. |

Sync env (optional; defaults in `scripts/sync-idx.ts`): `MLSGRID_MAX_LISTINGS` (0 = all listing data), `MLSGRID_MAX_PHOTOS` (1/listing — demo favors breadth; raise for galleries), `MLSGRID_MEDIA_MAX_LISTINGS` (700 — how many listings get photos; 0 = all), `MLSGRID_MEDIA_REQUEST_BUDGET` (0 = unlimited, the default — MLS Grid confirmed 2026-07-30 that images have no volume limit; the real constraints are ≤2 req/s pacing, ~1h signed-URL expiry (sync-idx refreshes stale URLs per listing), and never running two syncs concurrently on one token (sync-idx holds a pid lockfile)), `MLSGRID_SKIP_MEDIA`/`MLSGRID_NO_FETCH` (data-only / reuse-only runs). Defaults ingest the **entire** demo feed's *data* (paging every `@odata.nextLink`) so NWMLS can review every listing's fields, but **bound photo downloads** — MLS Grid throttles media to ≤2 req/s, so fetching all ~13k listings' photos would exceed the Netlify build window. Listings without downloaded photos keep their data and show a `NO_PHOTO` placeholder. Production needs persistent media hosting + a scheduled sync (§7.7). Copy `.env.example` → `.env.local` (gitignored) for local secrets.

**Production scope (decided with Andrew 2026-10-09; rules: MLS Grid IDX Rules 2026-09-17 §9/11/22/26/27 + NWMLS Data Use Policy D.1.j/k/l/m):** a rolling 30-day window — on-market NWMLS listings statewide that came on market within 30 days (`MLSGRID_STATUSES=Active,ActiveUnderContract,Pending` + `MLSGRID_LISTED_DAYS=30`, first 8 photos each via `MLSGRID_MAX_PHOTOS=8`) plus listings that closed within 30 days (`MLSGRID_CLOSED_DAYS=30`, primary photo only via `MLSGRID_SOLD_MAX_PHOTOS=1`). Storage budget ≈ 50 GB. Each run re-pulls the scope, reconciles the DB (aged-out rows deleted) and prunes bucket photos of listings that left the window (`pruneOrphanMedia`, guarded at 50%). Selecting listings by objective criteria is permitted (Rule 9) but requires the exclusion disclosure (`NEXT_PUBLIC_IDX_LIMITED=true`); sold listings must show listing AND buyer brokerage (Rule 22 NWMLS; policy D.1.k) — already in the UI; refresh ≥ every 12 h (Rule 11) — the scheduled job is slotted every 3 hours (`23 */3 * * *`) because GitHub delays and drops scheduled runs; twice-daily slots left gaps of up to 28 h in 2026-12. The site reads from Postgres in production (`SupabaseProvider`, `SUPABASE_ANON_KEY`); table DDL in `scripts/sql/listings.sql`.

**Production feed (since 2026-10-02):** `.env.local` now holds the PRODUCTION token (`MLSGRID_API_BASE=https://api.mlsgrid.com/v2`); the demo settings are backed up in `.env.demo.local`. The NWMLS production feed is ~2.4M records (2.3M Closed), so a production sync must be scoped: `MLSGRID_STATUSES` (comma list of `StandardStatus` values, currently `Active,ActiveUnderContract,Pending` ≈ 41k displayable listings, ~1.16M photos) and optionally `MLSGRID_CLOSED_SINCE` (ISO date → adds Closed listings modified after it). An unscoped run against the production host is refused (`MLSGRID_ALLOW_FULL_FEED=true` overrides). Each MLS Grid environment has its own bucket — production is `SUPABASE_MEDIA_BUCKET=idx-media-prod`, with its own mirror `.media-mirror-idx-media-prod/`; the sync stamps a bucket with its source (`state/source.json`) and refuses to mix demo and production data. `MLSGRID_SKIP_DB=true` leaves the `listings` table untouched. The snapshot is `data/mlsgrid-snapshot.json` (published gzipped as `data/mlsgrid-snapshot.json.gz`). `scripts/sync-loop.sh` runs budgeted passes back-to-back for a long photo backfill, then every 12h. Retired demo artifacts live in `../demo-archive/`.

**IDX data layer:** `npm run sync:idx` pulls the MLS Grid feed → `data/mlsgrid-snapshot.json` + `public/idx/` (both gitignored, regenerated at build). MLS Grid is a *replication* API, not query-through (≤2 req/s, refresh ≥12h); the sync downscales photos via `sharp` and enforces NWMLS display-suppression. See `content/legal/nwmls-idx-vendor-requirements.md`.

> ⚠️ `sharp` is NOT a declared dependency — `scripts/sync-idx.ts` imports it via
> Next.js's transitive install (`next` → `sharp ^0.34.3`). It works today, but if
> a Next upgrade drops or hoists `sharp` differently, the sync (and the Netlify
> token-deploy build) breaks. Fix at that point: add `sharp` to `devDependencies`.

Always confirm `npm run dev` is running on port 3000 before taking local screenshots.

**Deploy (Netlify):** `netlify.toml` overrides the build command to
`if [ -n "$MLSGRID_TOKEN" ]; then npm run fetch:snapshot || npm run sync:idx; fi && npm run build`
— a token deploy first tries to download the snapshot the scheduled sync
already published to the Supabase bucket (fast, and consistent with the media
actually there), falling back to a full `sync:idx` replication; a no-token
deploy still builds (placeholder data, NWMLS branding off). A `netlify.toml`
build command **overrides the Netlify dashboard**, so secrets/flags
(`MLSGRID_TOKEN`, `MLSGRID_API_BASE`, `MLSGRID_ORIGINATING_SYSTEM`,
`SUPABASE_URL`, `SUPABASE_MEDIA_BUCKET`, `NEXT_PUBLIC_IDX_NWMLS`,
`NEXT_PUBLIC_NOINDEX`) go under **Site settings → Environment**, not the toml.
`SUPABASE_SERVICE_ROLE_KEY` is NOT set on Netlify — builds only read the
public bucket. The Next.js runtime is auto-detected (no plugin/publish dir set).

---

## 5. Visual Comparison Workflow — THE CORE LOOP

This is the single most important workflow in this repo. Claude Code must use it on every meaningful UI change.

### 5.1 One-time setup

Install the Playwright MCP server:

```bash
claude mcp add playwright -- npx -y @playwright/mcp@latest
```

Verify with `claude mcp list` — you should see a `playwright` line in the output. If the command prints `No MCP servers configured.` or lists other servers but not `playwright`, **stop and tell me** before writing any UI code — don't try to re-install it yourself.

`playwright` is also a direct dev dependency (`package.json`), used by `/scripts/diff-*.ts` and `/scripts/capture-*.ts`. The MCP and the local install are separate: MCP drives interactive browser tools in this conversation; the local install powers the headless `tsx scripts/...` helpers.

### 5.2 The Playwright MCP tools Claude will use

| Tool                        | Purpose                                 |
| --------------------------- | --------------------------------------- |
| `browser_navigate`          | Load a URL                              |
| `browser_resize`            | Set viewport size                       |
| `browser_take_screenshot`   | Capture PNG (pass `fullPage: true`)     |
| `browser_snapshot`          | A11y tree, for layout debugging         |
| `browser_evaluate`          | Read computed styles when visual diff is ambiguous |

### 5.3 The three viewports — always all three

| Name    | Width | Height |
| ------- | ----- | ------ |
| Desktop | 1440  | 900    |
| Tablet  | 768   | 1024   |
| Mobile  | 375   | 812    |

### 5.4 The loop

For every page or component change:

1. **Pull live reference.** Navigate to the matching URL on `https://abigailrealtor.com`, resize to each viewport in turn, and `browser_take_screenshot` with `fullPage: true`. Save to `/screenshots/live/<page>-<viewport>.png`. Skip this step if the file already exists and is fresh (< 7 days).
2. **Capture local.** Navigate to `http://localhost:3000<path>`, same three viewports, same full-page screenshots. Save to `/screenshots/local/<page>-<viewport>.png`.
3. **Compare.** Open the live and local screenshots for one viewport at a time in Claude's context. Scan top-to-bottom and enumerate diffs in these categories, in priority order:
   1. **Layout** — section order, column widths, grid gaps, vertical spacing
   2. **Typography** — font family, size, weight, line-height, letter-spacing, color
   3. **Color** — backgrounds, accents, gradients, overlay opacities
   4. **Imagery** — aspect ratio, object-fit, crop focal point
   5. **Interactive states** — hover, focus, active (screenshot separately if needed)
   6. **Motion** — carousel timing, transition easing (note only; hold until last)
4. **Fix the top 3–5 highest-impact diffs.** Don't chase one-pixel details before the big stuff is right.
5. **Re-capture local → re-diff.** Repeat until the page reads "same" at a glance at all three viewports.

### 5.5 Measurement, not guessing

When a spacing, color, or font size is ambiguous from the screenshot alone, use `browser_evaluate` against the live site to read the actual computed style:

```js
getComputedStyle(document.querySelector('h1.hero-title'))
  .getPropertyValue('font-size')
```

**Never invent pixel values.** If you can't measure it, take another screenshot or ask me.

### 5.6 Rules

- Commit `/screenshots/live/` to git. These are the source of truth.
- `/screenshots/local/` is gitignored and regenerated every run.
- **Ad-hoc screenshots belong in `/screenshots/local/`, not the repo root.** `live-*.png` and `local-*.png` at root are gitignored, but other names (e.g. `footer-home.png`) will leak into commits — drop them under `/screenshots/local/` or delete after use.
- Never declare a page "done" without a final 3-viewport local screenshot passing visual diff.
- If the live site changes its layout mid-project, re-run `npm run capture-live` to refresh references.
- **Parity never overrides legal display rules.** When matching the live site on any listing page, do not remove or alter the NWMLS display elements in §7.11 (source attribution, member contact, Non-Active map distinction, IDX disclaimer) — flag the conflict instead.

### 5.7 Script helpers for the loop

`/scripts/diff-*.ts` automate parts of §5.4 so you don't have to re-drive the
MCP by hand every iteration. `diff-page.ts` takes a path and captures the three
viewports in one shot; `diff-dom.ts` diffs the rendered DOM structure (useful
when screenshots look close but layout containers differ). Use them when you're
iterating fast; drop back to the Playwright MCP when you need to inspect state,
hover, or read computed styles.

---

## 6. Design Tokens

**Source of truth: `app/globals.css`.** Tokens were extracted from
`https://abigailrealtor.com` on 2026-04-21 via `browser_evaluate` against the
live site. The header comment in `globals.css` records the raw measured values
(fonts, font sizes per heading level, section padding, container width, gold
accent `#DEAB33`, etc.) so future-you can re-verify without re-measuring.

Highlights you'll reach for often:
- Display font: **Forum** (`var(--font-display)`); body: **Poppins** (`var(--font-body)`). Both loaded via `next/font` in the root layout.
- Brand gold: `#DEAB33` (`--color-site-gold`), dim `#B58822`. Mapped onto `--primary`/`--accent`/`--ring` in the shadcn token set.
- Container: `1440px` (`--container-site`); section vertical rhythm: `96px` (`--spacing-section`).
- Headings are uppercase, `letter-spacing: 1px`, weight 400 — set globally in `@layer base`. Sizes `h1..h6 = 70/43/30/21/17/16px`.
- Corner radius is **0** everywhere — the live site has no rounded corners. Don't add `rounded-*` utilities without a deliberate reason.

If a value looks wrong, **re-measure via Playwright against the live site** before changing tokens — don't tweak by eye. Update the comment in `globals.css` alongside any change so the provenance stays accurate.

---

## 7. IDX / MLS — Fake API Layer

The live site is fed by **NWMLS via IDX**. Our `/lib/idx` layer puts every data source behind one `IDXProvider` contract, so the frontend calls our own `/api/listings` endpoints and never reads `/data/listings.json` directly. Two providers exist behind that contract — a fabricated `PlaceholderProvider` and the real `MLSGridProvider` (NWMLS) — and `/lib/idx/index.ts` picks one by env (`MLSGRID_TOKEN`; see §7.1, §7.7). Selecting a source is a **config flip, not a UI refactor**.

### 7.1 Architecture

```
UI components
    ↓ fetch('/api/listings?...')
/app/api/listings/route.ts           ← Next.js route handlers:
/app/api/listings/[id]/route.ts        validate query → call provider → validate response
    ↓ import { provider } from '@/lib/idx'
/lib/idx/index.ts                    ← exports the ACTIVE provider, selected by env (see below)
    ↓
   MLSGRID_TOKEN unset:
/lib/idx/placeholder-provider.ts     ← fabricated sample data; reads /data/listings.json; NWMLS branding OFF
   MLSGRID_TOKEN set:
/lib/idx/mlsgrid-provider.ts         ← genuine licensed NWMLS data; reads the data/mlsgrid-snapshot.json
                                       snapshot built by `npm run sync:idx` (scripts/sync-idx.ts)
```

Both implement the same `IDXProvider` contract; `index.ts` picks one at module
load based on `MLSGRID_TOKEN`. This env switch is a deliberate legal guardrail:
fabricated data can never be served while a licensed feed is configured. NWMLS
attribution in the UI is gated *separately* by `NEXT_PUBLIC_IDX_NWMLS` (see §4).

### 7.2 The `IDXProvider` interface (`/lib/idx/provider.ts`)

This is the contract. Every provider implementation must satisfy it exactly.
(The types below are defined in `types/listing.ts` and re-exported by
`lib/idx/provider.ts`, which adds the `IDXProvider` interface itself.)

```ts
export type ListingStatus = 'for-sale' | 'pending' | 'sold'
export type PropertyType  = 'single-family' | 'condo' | 'townhouse' | 'multi-family' | 'land'

export interface ListingFilter {
  city?: string
  zip?: string           // 5-digit ZIP; matches on the first 5 digits of the listing's zip
  minPrice?: number
  maxPrice?: number
  minBeds?: number
  minBaths?: number
  propertyType?: PropertyType
  status?: ListingStatus // 'for-sale' means "Active" and ALSO matches 'contingent' (NWMLS rule)
  brokerage?: string     // one member firm, punctuation/case-insensitive exact match (spotlight)
}

export interface Pagination {
  limit: number    // 1–75
  sort?: 'price-asc' | 'price-desc' | 'mid-first'  // omitted = photo first, price high→low;
                   // 'mid-first' = Active, then Pending, then Sold; inside each, photo listings ≥ $900k
                   // cheapest first, then the rest (search + spotlight)
  offset: number   // >= 0
}

export interface ListingSummary {
  id: string             // provider-stable ID, used in URLs
  mlsNumber: string
  slug: string           // SEO-friendly path segment
  address: string
  city: string
  state: string
  zip: string
  price: number
  beds: number
  baths: number
  sqft: number
  status: ListingStatus
  primaryImage: string
}

export interface ListingDetail extends ListingSummary {
  description: string
  images: string[]
  coordinates: { lat: number; lng: number }
  yearBuilt: number
  propertyType: PropertyType
  features: string[]
  schoolDistrict?: string
  listingAgent?: string
}

export interface IDXProvider {
  list(filter: ListingFilter, page: Pagination): Promise<{
    items: ListingSummary[]
    total: number
  }>
  get(id: string): Promise<ListingDetail | null>
}
```

### 7.3 Endpoints

**`GET /api/listings`**

Query params (all optional): `city`, `zip`, `min_price`, `max_price`, `min_beds`, `min_baths`, `property_type`, `status`, `brokerage`, `limit` (default 20, max 75), `offset` (default 0), `sort` (`price-asc` | `price-desc` | `mid-first`; omitted = photo first, price high→low). `mid-first` (the IDX search and homepage spotlight, since 2026-12-03) groups results Active (for-sale + contingent) → Pending → Sold (`MID_FIRST_GROUPS`) and, inside each group, leads with photo listings at or above `MID_FIRST_FLOOR` ($900k) cheapest first, then the group's other listings — an ordering only, nothing is excluded; `SupabaseProvider.listMidFirst` counts each segment and stitches the page from range queries, and `sortListings` in `lib/idx/filter.ts` must match it.

`status=for-sale` is the "Active" search and also returns `contingent` listings
(NWMLS requires it — contingent listings are still for sale). Both providers
share the filter predicate in `lib/idx/filter.ts`; don't reimplement matching
per-provider.

Response 200:
```json
{
  "items": [/* ListingSummary[] */],
  "total": 147,
  "limit": 20,
  "offset": 0
}
```

**`GET /api/listings/[id]`**

Response 200: `ListingDetail` object.
Response 404: `{ "error": "Listing not found" }`.

### 7.4 Runtime validation with Zod

Every route handler validates query params on the way in and the provider's response on the way out. Mismatches surface immediately as 500s rather than rendering broken cards.

```ts
// /lib/schemas.ts — single source of truth for validation
import { z } from 'zod'
export const listingFilterSchema    = z.object({ /* ... */ })
export const listingSummarySchema   = z.object({ /* ... */ })
export const listingDetailSchema    = listingSummarySchema.extend({ /* ... */ })
```

Validation failures return:
- **400** for bad input (e.g., `min_price=notanumber`)
- **500** for provider contract violations (log loudly — this is a bug)

### 7.5 Frontend usage

```ts
// components/home/spotlight-listings.tsx
const res = await fetch('/api/listings?status=for-sale&limit=6', {
  next: { revalidate: 300 }, // ISR cache for 5 min
})
const { items } = await res.json()
```

**Never import `/data/listings.json` directly from a component or page.** If you're tempted, stop — use the API. This rule is what makes the future IDX swap a one-line change.

### 7.6 Contract tests (`npm run test:idx`) — NOT YET IMPLEMENTED

Planned: a small test suite in `/tests/idx.contract.test.ts` that hits both
`provider.list()` and `provider.get()` and asserts the Zod schemas pass. Any
new provider implementation must pass these tests before being swapped in.
No test runner is installed today — running `npm run test:idx` will fail.
Writing the suite is tracked in `TODO.md` under "Tech debt / follow-ups".

### 7.7 The real provider — MLS Grid (NWMLS)

The real provider — NWMLS via **MLS Grid** — **is implemented**, not future
work. Binding requirements (compliance, API v2 rules, rate limits,
prefixed-keyfield handling) and the source PDFs live in
**`content/legal/nwmls-idx-vendor-requirements.md`** and
**`content/legal/nwmls/`** (the latter is gitignored — sensitive vendor docs
kept locally only, so it may not exist on a fresh clone; the distilled
requirements doc is the canonical in-repo reference). Read that before
changing anything in the IDX layer.

**What exists today:**

- `lib/idx/mlsgrid-provider.ts` implements `IDXProvider`. It does **not**
  fetch-per-request — MLS Grid is a **replication API, not a query-through
  proxy**. It reads a committed-at-build snapshot (`data/mlsgrid-snapshot.json`) and
  just filters + paginates, the same role `PlaceholderProvider` plays.
- `scripts/sync-idx.ts` (`npm run sync:idx`) is the replication step: it pulls
  the feed, honors the `MlgCanView` delete flag, strips prefixed keyfields,
  enforces NWMLS display-suppression, downscales photos via `sharp`, and writes
  media locally to `public/idx/` (never hot-link MLS Grid media URLs).
  `lib/idx/mlsgrid-map.ts` maps the raw MLS Grid records onto our types.
- `lib/idx/index.ts` selects the provider by `MLSGRID_TOKEN` (§7.1) — there is
  no manual one-line code edit to make; flipping the env var is the swap.
- **Scheduled replication is live** (`.github/workflows/sync-idx.yml`): every
  3h (Rule 11's minimum is 12h; GitHub's scheduler is too unreliable to slot
  it only twice a day) GitHub Actions runs `sync:idx` in
  **remote-media mode** — all photos for all listings replicate incrementally
  to the public Supabase Storage bucket (`idx-media`; uploaded-keys manifest at
  `state/uploaded.json` skips already-replicated media), the snapshot is
  published to the bucket, the `listings` Postgres table is upserted, and a
  Netlify build hook rebuilds the site via `fetch:snapshot`. The one-time full
  photo backfill completed 2026-08-07 (12,863 of 12,877 demo listings have
  complete galleries; the rest are NWMLS-suppressed or photo-less in the feed).
  A local mirror of the bucket lives in gitignored `.media-mirror/`.
- **Supabase Postgres mirror (Phase B store):** `public.listings` holds each
  mapped `ListingDetail` as jsonb with GENERATED search columns mirroring
  `lib/idx/filter.ts` semantics (RLS on, public SELECT). The sync upserts it
  non-fatally; `npm run db:load` does manual full loads (with reconcile —
  that's how `MlgCanView` revocations propagate).

**What's still future (do NOT promise a timeline without scoping):**

- `mlsgrid-provider.ts` still reads the **snapshot file**, not the DB. The
  Phase B swap — file read → Postgres query — is planned after NWMLS staging
  approval. The `IDXProvider` surface stays identical when that lands; nothing
  in the UI/API changes.
- NWMLS requires a **demo-data staging site** for review before production
  approval is granted (use the DEMO token + `api-demo.mlsgrid.com`; see §4).
  Review rounds are in progress — see `CHANGELOG.md` for the per-round fixes.

### 7.8 Placeholder data

`/data/listings.json`: 12–15 listings across King County at realistic prices ($500k–$3M), mixing Bellevue, Seattle, Newcastle, Kirkland, Shoreline, Renton. Property photos from Unsplash (real-estate category), downloaded to `/public/listings/`. All IDs prefixed `placeholder-` (e.g., `placeholder-nwm-0001`) — never use real MLS numbers that could collide.

### 7.9 API rate limiting

`/api/contact` is rate-limited to **5 submissions / 10 minutes / IP** and
rejects any payload larger than **16 KB** before parsing, so the form can't
be used as a spam relay. Implementation: in-memory
token-bucket in `lib/rate-limit.ts`. Multi-instance deployments (e.g.,
Netlify scaling up) will need a shared store (Redis / Upstash) — flagged
inline in the file.

`GET /api/listings` with a `bounds` param (the search map's viewport search,
fired after each pan/zoom) is rate-limited to **60 requests / minute / IP**
with the same token bucket, under its own `map:<ip>` key so it never shares
the contact form's allowance. Over the limit the route returns **429** with
`Retry-After`; `home-search-client.tsx` then keeps the results already on
screen and shows a one-line notice instead of blanking the grid. Searches
without `bounds` — filter/page queries and the server-side self-fetches from
`/properties` and the homepage spotlight — are not limited.

### 7.10 What NOT to do

- Don't scrape the NWMLS feed — licensed data, violates ToS.
- Don't embed the current Luxury Presence site as an iframe.
- Don't fabricate MLS numbers that overlap the real namespace.
- Don't import `/data/listings.json` from UI code — always through the API.
- Don't ship real listing-agent names or broker contact info in placeholder data.

### 7.11 NWMLS display compliance — load-bearing UI, do NOT regress

The listing UI carries **legally-mandated display elements**, not stylistic
choices. They are required by the NWMLS Data Use Policy and MLS Grid IDX Rules
(source PDFs in `content/legal/nwmls/`, distilled in
`content/legal/nwmls-idx-vendor-requirements.md`) and were added across the
recent `fix(legal): …` commits. All of them are gated behind
`NEXT_PUBLIC_IDX_NWMLS` (off → fabricated placeholder mode, on → licensed feed):

- **Listing broker attribution in NWMLS's prescribed format** (MLS GRID IDX Rule 22; NWMLS compliance notice via MLS Grid, effective 2026-10-15, $250 fines per uncorrected violation) — `Listing Broker: [firm name]; [broker name]; [contact phone]; [contact email]`, phone/email omitted only when the feed lacks them. One component renders it everywhere: `components/listings/listing-broker-attribution.tsx` (fields `brokerageName`, `listingAgent`, `listingContactPhone`, `listingContactEmail`, mapped in `lib/idx/mlsgrid-map.ts`). It must be at least as prominent in font size and color as any call-to-action button, sit adjacent to every contact-broker button (on the listing page: above "Request a Tour" and above "Contact Abigail", plus under the main photo), and be above the fold where there is no such button (listing cards) — on web and mobile. Don't shrink, lighten, move or reword it.
- **Source attribution** on every listing card/detail (`listing-card.tsx`,
  `listing-detail.tsx`) — the originating brokerage/MLS line per Rule 22 & idx@nwmls.com.
- **Member contact adjacent to the listing** (Rule 22) — broker/agent contact must sit next to the listing data.
- **Non-Active listings visually distinguished on the map** (Data Use Policy §E.5) — see `listings-map.tsx`.
- **Site-wide IDX disclaimer + exclusion disclosure** — `footer-mls-grid.tsx`, `site-footer.tsx`.
- **`MlgCanUse` / `MlgCanView` gating** at the data layer — `lib/idx/mlsgrid-map.ts` enforces whole-listing opt-out and display suppression before anything reaches the UI.
- **Homepage spotlight features ONLY the member's own brokerage** (idx@nwmls.com, 2026-07-13) — `spotlight-listings.tsx` filters to `OWN_BROKERAGE_NAME` ("John L. Scott, Inc.") via the `brokerage` filter whenever the licensed feed is active. Don't widen it to other firms' listings.
- **Active searches include Contingent listings** (idx@nwmls.com, 2026-07-13) — `status=for-sale` matches `ACTIVE_STATUSES` in `lib/idx/filter.ts`, and the search toolbar labels the option "Active". Don't make for-sale exact-match again.
- **`/properties` featured/sale/sold views restricted to own brokerage** (NWMLS review 2026-07-21) — `/properties/sale`, `/properties/sold`, and the Featured + Recently Sold sections on `/properties` show only John L. Scott, Inc. listings, same rule as the homepage spotlight. General IDX search (`/home-search`) is unaffected.
- **Days-on-market is labeled "CDOM" and uses NWMLS's prescribed calculation** (idx@nwmls.com, 2026-08-11) — `lib/cdom.ts` implements `Today − OriginatingSystemModificationTimestamp + CumulativeDaysOnMarket` for on-market (Active/Contingent) listings, stored value unchanged for pending/sold. Don't display the raw feed field directly.

**The §5 visual-parity loop is the main way these get broken.** The live
Luxury Presence site does NOT render some of these the same way, so "make local
match live" can tempt you to delete an attribution line or the map legend. Don't.
If a parity fix would remove or alter any element above, stop and flag it —
keeping these is a higher priority than pixel parity. Treat their copy as
verbatim legal text (§9.12).

---

## 8. Pages to Build

The canonical build-order checklist with live status lives in **`TODO.md`**
(under "Build checklist"). Work through it top-to-bottom and complete visual
parity for page N before starting page N+1. Open questions and per-page
follow-ups are tracked in the same file — consult it before starting a page
so you don't re-litigate decisions Abigail has already weighed in on.

---

## 9. Rules for Claude Code

1. **Confirm the Playwright MCP is available at the start of every session.** If not, stop and tell me.
2. **Screenshot first, code second.** Before writing CSS for any section, screenshot the corresponding section on the live site.
3. **Content is copied, not invented.** All copy comes verbatim from the live site and is stored in `/content/`. If a piece of copy is unclear, ask — don't make it up.
4. **Images from the live site** are downloaded and stored in `/public/images/`, with filenames that describe what they are (`hero-ferry-sunrise.jpg`, not `img1.jpg`).
5. **One component per commit.** Small, reviewable diffs.
6. **Semantic HTML always.** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`. The live site is lazy about this; we're not.
7. **A11y baseline:** every image has alt text, every form input has a label, every interactive element is keyboard-reachable. Run `browser_snapshot` to verify the a11y tree.
8. **No generic AI-style placeholder text.** No "Lorem ipsum", no "Welcome to our amazing real estate website".
9. **Responsive by default.** Tailwind's `sm/md/lg/xl` breakpoints align with our three test viewports: mobile = base, tablet = `md`, desktop = `lg`.
10. **Ask before deviating.** If the live site does something you think is a bad idea (bad a11y, bad SEO, bad UX), flag it and ask — don't silently "improve" it.
11. **This is a paid client engagement — act accordingly.**
    - Don't hit Abigail's real phone/email/contact endpoints. Contact form in dev posts to `/api/contact` which logs to console only; in production the browser also posts to Netlify Forms.
    - Don't modify or attempt to access the live Luxury Presence site — we only read from it (screenshots, content, images).
    - Don't push directly to `main`. Work on a feature branch (e.g. `feat/page-parity`, `fix/footer-disclaimer`) and merge to `main` only after `npm run lint` passes and all three viewports pass visual diff. PRs are preferred but solo merges are OK for trivial fixes.
    - Keep a running `CHANGELOG.md` of client-visible changes — it becomes the handoff review agenda.
12. **Legal text is verbatim.** The NWMLS IDX disclaimer, DMCA notice, and privacy policy wording are copied exactly from the live site into `/content/legal/` and rendered unchanged. Don't paraphrase them, don't "clean them up." The only departures are the ones logged in each file's HTML comment header (vendor-contact repointing, and the 2026-11-17 Follow Up Boss SMS-registration additions to Sections 4 and 11 of the privacy policy). Any new wording a vendor or Abigail requires goes in the same way: added verbatim, logged in that header. `/privacy-policy` and `/terms-and-conditions` both render `terms-and-conditions.md`; link to `/privacy-policy`.

---

## 10. SEO (non-negotiable for a realtor site)

- Unique `<title>` and `<meta description>` per page
- Open Graph + Twitter card images per page
- `structured-data.ts` with `RealEstateAgent` and `LocalBusiness` JSON-LD on the home page
- `Product` / `Residence` JSON-LD on each listing page (placeholder data is fine)
- `sitemap.xml` and `robots.txt` served via Next.js metadata routes at
  `app/sitemap.ts` and `app/robots.ts`. Sitemap base URL reads from
  `NEXT_PUBLIC_SITE_URL` with a fallback to `https://abigailrealtor.com`.
- Canonical URLs, `openGraph`, and `twitter` metadata on every page (see
  `CHANGELOG.md` → SEO for the current coverage)

---

## 11. Open Questions (for Abigail)

Flagged here so we don't hit them mid-build. Track status in `TODO.md`.

- **Contact form destination** — submissions go to the Netlify Forms inbox; which email(s) should Netlify's form notifications go to? (Resend was dropped 2026-11-14.)
- **Instagram feed** — handle + approach: static screenshot grid, Instagram Basic Display API (requires her FB developer account), or a third-party widget (Elfsight, LightWidget)?
- **Calendly / booking link** — does she have one? If so, add to "Let's Connect" CTAs.
- **Blog** — will she write posts? If yes, CMS choice: MDX in repo, Sanity, or Contentful?
- **Real IDX provider** — DECIDED: NWMLS via **MLS Grid**. Vendor application is in progress (Terebey Technologies LLC). Next step is a demo-data staging site for NWMLS review. Requirements + source docs in `content/legal/nwmls-idx-vendor-requirements.md`. (Originally weighed against resellers Realtyna / iHomefinder / Showcase IDX.)
- **Analytics** — is Plausible fine, or does she want Google Analytics 4 for compatibility with Luxury Presence reporting?
- **Home valuation** — the live page is a form that feeds into a third-party tool. Which provider? (HomeBot, HouseCanary, or a simple contact-form-with-intent.)
- **Domain / DNS cutover plan** — how and when do we point `abigailrealtor.com` DNS from Luxury Presence → Netlify?
- **Cookie banner / consent** — WA state doesn't require one, but if she expects out-of-state/EU traffic we should add it.

---

## 12. Branding

This IS the real client. Keep all of the following verbatim:
- Name: **Abigail Anderson**
- Phone: **(425) 236-2853**
- Address: **11040 Main St Suite 200, Bellevue, WA 98004**
- Brokerage: **John L. Scott Real Estate**
- All bio copy, testimonials, headshots, and photography currently on the live site.

Email address is obfuscated on the live site via Cloudflare email protection — pull the real address from her directly before go-live, don't try to decode the `cdn-cgi/l/email-protection` link.

No global find-and-replace pass. If a piece of copy sounds off, flag it in `TODO.md` — don't edit it silently.

---

*Last updated: 2026-08-25 (drift fixes: Supabase pipeline — remote-media sync, `fetch:snapshot`/`db:load` scripts, scheduled GitHub Actions replication, Postgres `listings` mirror, `.media-mirror/`; Netlify build now prefers the published snapshot; §7.11 gains the CDOM display calculation (`lib/cdom.ts`) and the own-brokerage `/properties` restriction from the 2026-07-21 / 2026-08-11 NWMLS review rounds).*
