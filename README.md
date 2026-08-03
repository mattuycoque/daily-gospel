# Daily Gospel

A minimal, installable Progressive Web App for reading the day's Catholic Mass
readings — First Reading, Responsorial Psalm, Second Reading (Sundays), and
Gospel — with commentary, built with Next.js and deployed on Vercel.

## Features

- **Daily Mass readings** — scraped live from [USCCB](https://bible.usccb.org),
  with full verse text from [bible-api.com](https://bible-api.com) (WEB translation)
- **±5 day date navigation** — browse the readings for any day in a rolling
  window around today, with prev/next arrows disabled at the boundary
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
- **Mobile menu** — lists live features and the roadmap below
- **Light/Dark theme toggle** — outlined toggle button, persisted via `next-themes`
- **Installable PWA** — offline-ready via Serwist, with an offline fallback page
- **Timezone-correct "today"** — resolved from the visitor's own device clock
  client-side, with an `Asia/Manila`-anchored server-side fallback for the
  boundary/redirect check

## Roadmap

Ideas for future integrations, drawn in part from the
[awesome-catholic](https://github.com/servusdei2018/awesome-catholic) list:

- Liturgy of the Hours
- Saint of the Day
- Catholic prayer library
- Catechism (CCC) lookup
- Rosary companion
- Multilingual readings

## Data sources & attribution

| Source | Used for | Notes |
|---|---|---|
| [USCCB](https://bible.usccb.org) | Daily lectionary citations & liturgical day | Scraped, cached daily |
| [bible-api.com](https://bible-api.com) | Full verse text (WEB translation) | Cached daily |
| [evangeli.net](https://evangeli.net/gospel) | Gospel commentary | Attributed to the writing priest; site invites republishing |
| [Catholic Daily Reflections](https://catholic-daily-reflections.com) | Gospel commentary fallback | My Catholic Life! |
| [Lumen Impulse](https://github.com/michaelporwol/lumen-impulse) | Gospel commentary fallback | CC BY 4.0 — "Lumen Impulse — lumenexamen.com" |
| [caminho-api](https://github.com/ElderFausto/caminho-api) | Daily point number from *The Way* | Point numbers only; text linked to escriva.org (English) |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

## Deploy on Vercel

This project is configured for [Vercel](https://vercel.com), including a daily
cron (`vercel.json`) that pre-warms the fetch cache. See the
[Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying)
for more details.
