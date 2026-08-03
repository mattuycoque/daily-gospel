# Plan: Our Daily Readings + St. Josemaria Commentary PWA

A mobile-optimized Next.js PWA showing full daily Mass readings (Gospel highlighted,
citations from USCCB, text from the public-domain WEB translation) with a curated St.
Josemaria Escriva commentary, dark/light toggle, minimal neutral design, installable
offline experience, deployed on Vercel.

## Decisions locked in

- **Stack**: Next.js (App Router, TypeScript) + Tailwind CSS, deployed as installable PWA
- **Gospel/readings source (revised after Phase 0 spike, see below)**: liturgical day
  title + Scripture citations scraped from USCCB's public daily readings page, actual
  verse text fetched from the public-domain World English Bible (WEB) via bible-api.com
- **Commentary (revised after Phase 0 spike, see below)**: curated local Escriva quote
  dataset (primary and only automated source), with a static link to Opus Dei's
  Gospel-commentary section for further reading
- **Offline**: full PWA support (installable + cache last 7-day window)
- **Hosting**: Vercel (serverless + Vercel Cron for daily pre-warm)
- **Date navigation**: simple prev/next arrow buttons + date label (no swipe/strip),
  range = today -1 day to +5 days (7 days total), disable arrows at boundary
- **Fonts/colors**: fully modern sans-serif everywhere (Inter via `next/font/google`),
  minimal neutral palette (black/white/gray only, no accent color), dark/light toggle via
  `next-themes`, class strategy, persisted to localStorage
- **Language**: English only
- **Caching**: Next.js ISR / fetch cache only, revalidated daily via Vercel Cron hitting a
  revalidate route — no database

## Phase 0 spike findings (completed)

- **Universalis**: no public/free JSON API exists — it's a paid registration-code product
  (apps/e-books/emails only). Dropped as a data source.
- **Evangelizo / dailygospel.org**: is a client-rendered SPA backed by a private API with
  no discoverable/stable public endpoint; reverse-engineering it would be fragile and of
  unclear legitimacy. Dropped as a data source.
- **USCCB** (`bible.usccb.org/bible/readings/MMDDYY.cfm`): public, server-rendered,
  crawlable HTML page per date (verified structure: `.b-lectionary h2` = liturgical day
  title, `.b-verse` blocks each with `.content-header h3.name` = reading type and
  `.content-header .address a` = Scripture citation). However, the page's own translated
  text (NAB) and Psalm refrains are explicitly copyrighted ("may not be reproduced,
  distributed... without permission in writing"). **Decision: scrape only the liturgical
  day title and Scripture citations (facts, not copyrightable expression), never the
  translated text itself.**
- **bible-api.com**: free, no API key, defaults to the World English Bible (WEB),
  explicitly Public Domain; verified it supports both verse ranges (`matthew+14:22-36`)
  and comma-separated non-contiguous verses (`psalm+119:29,43,79,80,95,102`), matching
  the citation formats USCCB publishes. **Decision: use this for all displayed Scripture
  text.**
- **Opus Dei (opusdei.org)**: returns HTTP 403 on every path tested (homepage included),
  indicating active bot protection. Automated server-side scraping is not reliably
  feasible and attempting to bypass their bot protection would be inappropriate.
  **Decision: dropped as a live-fetch source.** Instead, link out (static URL, not
  fetched) to Opus Dei's Gospel-commentary section for users who want more.
- **Commentary approach**: use a curated local dataset of short St. Josemaria Escriva
  excerpts (from his published/public writings, properly attributed) tagged by liturgical
  season/weekday/theme, matched to the day's Gospel; this is the sole automated
  commentary source (no live "fallback" needed since there is no live primary anymore).

## Architecture / file plan

- `app/layout.tsx` — root layout, ThemeProvider, Inter font
- `app/manifest.ts` — PWA manifest (Next.js native manifest route)
- `app/reading/[date]/page.tsx` — main page, date = `YYYY-MM-DD`, validates within
  -1/+5 days of today, server component fetches data
- `app/page.tsx` — redirects to `/reading/{today}` (client-computed local date)
- `app/api/revalidate/route.ts` — secret-protected endpoint hit by Vercel Cron daily to
  pre-warm/revalidate cache
- `lib/dates.ts` — -1/+5 day window calc, boundary clamping, formatting
- `lib/usccb.ts` — fetch + parse (cheerio) USCCB page for a date: liturgical day title +
  Scripture citations only, Next fetch cache w/ tag per date, `revalidate: 86400`
- `lib/bible.ts` — fetch client for bible-api.com (WEB translation) given a citation
  string, typed response, cached alongside the citation
- `lib/commentary/escriva.ts` + `data/escriva-quotes.json` — curated dataset, matched by
  liturgical season/weekday/theme to the day's Gospel, deterministic per date
- `components/DateNav.tsx` (client) — prev/next buttons, disabled at the -1/+5 day boundary, subtle
  transition on change
- `components/ReadingsView.tsx` — collapsible 1st reading/Psalm/2nd reading, Gospel
  highlighted/larger
- `components/CommentaryCard.tsx` — Escriva commentary + source attribution/link
- `components/ThemeToggle.tsx` (client) — dark/light switch using `next-themes`
- `app/globals.css` — Tailwind + CSS variable tokens for light/dark neutral palette
- `next.config` + Serwist (`@serwist/next`) — modern service worker for App Router PWA,
  runtime caching (StaleWhileRevalidate) for readings/commentary responses for offline
  7-day window
- `public/icons/*` — app icons (multiple sizes) for manifest

## Steps

### Phase 0: Research spike — COMPLETE (see findings above)

1. ~~Confirm Universalis API access~~ — no public API exists, dropped.
2. ~~Confirm Opus Dei daily commentary page~~ — blocked by bot protection (403), dropped
   as live source; kept only as a static outbound link.
3. Curate initial `escriva-quotes.json` dataset (~30-50 short excerpts w/ theme tags +
   attribution) — done as part of Phase 2 implementation below.

### Phase 1: Scaffolding (depends on Phase 0 findings for env vars only)

4. Init Next.js (App Router, TS, Tailwind, ESLint), repo structure as above.
5. Set up `next/font` Inter, base `globals.css` with neutral color tokens (light+dark),
   `next-themes` provider.

### Phase 2: Data layer (parallel with Phase 3 UI shell)

6. Implement `lib/dates.ts` (-1/+5 day window + clamping).
7. Implement `lib/usccb.ts` (citation scraper) + `lib/bible.ts` (WEB text fetch) client +
   types, with Next fetch cache/tags.
8. Implement `lib/commentary/escriva.ts` + `data/escriva-quotes.json`, deterministic
   `getCommentary(date, gospelCitation)` matcher.

### Phase 3: UI (depends on Phase 2 data shape, can scaffold with mocks in parallel)

9. Build `app/reading/[date]/page.tsx` composing DateNav + ReadingsView + CommentaryCard,
   server-fetches via Phase 2 functions.
10. Build `DateNav.tsx` (prev/next, disable at boundary, subtle CSS/view-transition on
    date change).
11. Build `ReadingsView.tsx` (expandable sections, Gospel emphasized) and
    `CommentaryCard.tsx` (attribution footer).
12. Build `ThemeToggle.tsx`, wire into layout header.
13. Polish: mobile touch targets ≥44px, safe-area-insets, `prefers-reduced-motion`
    handling, loading/skeleton states, error states (data fetch failure messaging).

### Phase 4: PWA (depends on Phase 3 stable)

14. Add `app/manifest.ts` + icons.
15. Integrate `@serwist/next` service worker, runtime caching strategy for
    readings/commentary API calls, offline fallback page.
16. Verify installability + offline behavior for cached 7-day window.

### Phase 5: Deployment & automation

17. Deploy to Vercel, set env vars (Universalis key if needed, revalidate secret).
18. Configure Vercel Cron -> `app/api/revalidate/route.ts` daily (pre-warm today's +
    boundary day's cache).

### Phase 6: QA & polish

19. Lighthouse mobile audit (performance/PWA/accessibility ≥90).
20. Manual test: date boundary behavior, offline mode, dark/light persistence across
    reload, commentary fallback path (simulate Opus Dei failure).

## Verification

- Lighthouse mobile report (Performance, Accessibility, Best Practices, PWA all green)
- Manual: navigate to today-3 and today+3, confirm arrows disable correctly beyond range
- Manual: toggle theme, reload page, confirm persisted
- Manual: disconnect network after visiting a day, confirm offline cached view still
  renders
- Manual: temporarily break the USCCB fetch (bad URL) and confirm the page fails
  gracefully with an error state rather than crashing

## Further considerations (flagged to user)

1. USCCB page structure could change without notice; scraper should fail gracefully and
   log/alert rather than serve broken data.
2. Escriva excerpts are copyrighted by the Studium Foundation/Prelature; short quoted
   excerpts with attribution for devotional commentary is standard practice, but if this
   app is published widely, consider reaching out for permission.
