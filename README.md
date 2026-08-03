# Our Daily Readings

A minimal, installable Progressive Web App for reading the day's Catholic Mass
readings — First Reading, Responsorial Psalm, Second Reading (Sundays), and
Gospel — with commentary, built with Next.js and deployed on Vercel.

## Tech stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4, `next-themes` (light/dark, class strategy)
- **PWA**: [Serwist](https://serwist.pages.dev) service worker — offline caching,
  offline fallback page, Web Push (`push`/`notificationclick` handlers)
- **Scraping**: [Cheerio](https://cheerio.js.org) for parsing USCCB, evangeli.net,
  and Catholic Daily Reflections
- **Push notifications**: [`web-push`](https://www.npmjs.com/package/web-push)
  (VAPID) for sending; subscriptions persisted in [Vercel Blob](https://vercel.com/docs/vercel-blob)
- **Hosting**: [Vercel](https://vercel.com) — serverless functions, Vercel Cron
  (daily cache pre-warm + push send), Vercel Blob (private store)

## Features

- **Daily Mass readings** — scraped live from [USCCB](https://bible.usccb.org),
  with full verse text from [bible-api.com](https://bible-api.com) (WEB translation).
  Falls back to [evangeli.net](https://evangeli.net/gospel) automatically if
  USCCB is unreachable, so a page never dead-ends on an upstream outage.
- **Date navigation** — browse the readings from yesterday through 5 days
  ahead, with prev/next arrows disabled at the boundary
- **Liturgical calendar** — universal feast/rank parsing plus an Opus Dei
  calendar overlay for its own proper feast days
- **Gospel commentary**, sourced live from global English Catholic daily-reflection
  sites, in this priority order and refreshed daily:
  1. [evangeli.net](https://evangeli.net/gospel) — "222 priests comment on daily
     Gospel", explicitly welcomes republishing with attribution
  2. [Catholic Daily Reflections](https://catholic-daily-reflections.com) (My Catholic Life!)
  3. [Lumen Impulse](https://github.com/michaelporwol/lumen-impulse) — nightly
     AI-generated English reflection, CC BY 4.0, via [lumenexamen.com](https://lumenexamen.com)
- **A word from St. Josemaria Escriva** — a curated quote matched by theme to
  the day's Gospel, plus a daily rotating link to a numbered point of *The Way*
  (point numbers sourced from [caminho-api](https://github.com/ElderFausto/caminho-api),
  linked to the official English text on escriva.org)
- **Daily notification** — optional Web Push opt-in that sends the day's word
  from The Way each morning; works on Android and, once the app is added to
  the Home Screen, iOS 16.4+
- **Manual refresh** — a menu button that revalidates the readings/commentary
  cache on demand, for all currently visible days
- **Add to Home Screen instructions** — iOS/Android-toggleable steps in the menu
- **Light/Dark theme toggle** — outlined toggle button, persisted via `next-themes`
- **Installable PWA** — offline-ready via Serwist, with an offline fallback page
- **Timezone-correct "today"** — resolved from the visitor's own device clock
  client-side, with an `Asia/Manila`-anchored server-side fallback for the
  boundary/redirect check
- **Private family prayer reader** — a password-gated page for personal family
  content, kept out of the public repo (see below)

## Data sources & attribution

| Source | Used for | Notes |
|---|---|---|
| [USCCB](https://bible.usccb.org) | Daily lectionary citations & liturgical day | Primary; cached daily |
| [bible-api.com](https://bible-api.com) | Full verse text (WEB translation) | Cached daily |
| [evangeli.net](https://evangeli.net/gospel) | Readings backup + Gospel commentary | Attributed to the writing priest; site invites republishing |
| [Catholic Daily Reflections](https://catholic-daily-reflections.com) | Gospel commentary fallback | My Catholic Life! |
| [Lumen Impulse](https://github.com/michaelporwol/lumen-impulse) | Gospel commentary fallback | CC BY 4.0 — "Lumen Impulse — lumenexamen.com" |
| [caminho-api](https://github.com/ElderFausto/caminho-api) | Daily point number from *The Way* | Point numbers only; text linked to escriva.org (English) |

## Private content & secrets

This repo is public. Anything personal (e.g. `assets/`, the family prayer text)
is gitignored and served only from Vercel environment variables / Vercel Blob —
never committed. See `FAMILY_PRAYER_*`, `VAPID_*`, `CRON_SECRET`, and
`BLOB_READ_WRITE_TOKEN` in the Vercel project settings.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

## Deploy on Vercel

This project is configured for [Vercel](https://vercel.com), including daily
crons (`vercel.json`) that pre-warm the fetch cache and send the daily push
notification. See the
[Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying)
for more details.
