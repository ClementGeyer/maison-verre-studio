# Maison Verre — Studio

Concept showcase for a fictional Parisian perfumery and private scent atelier.
Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (strict)** and plain **CSS Modules**,
and exported as a fully static site for **Cloudflare Pages**.

All imagery is inline SVG or pure CSS. The site loads no external images, and fonts are
self-hosted by `next/font` at build time.

## Requirements

- Node.js **20** (pinned in `.nvmrc`; `package.json` engines: `>=20.9.0`)
- npm

## Local development

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:3000
npm run build      # production static export to ./out
npm run start      # serve ./out locally (npx serve out)
```

| Command             | Description                                      |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Next.js dev server with hot reload               |
| `npm run build`     | Type-checked production static export → `out/`  |
| `npm run start`     | Serve the exported `out/` directory              |
| `npm run lint`      | ESLint (`eslint-config-next`)                    |
| `npm run typecheck` | `tsc --noEmit`                                   |

## Routes

| Route         | Exported file              | Contents                                                                                  |
| ------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| `/`           | `out/index.html`           | Editorial hero, filterable signature collection with formula quick-view drawer, atelier craft band, workshops teaser |
| `/create/`    | `out/create/index.html`    | Four-step bespoke scent studio (family → notes → flacon → label) with live bottle stage, price strip and printable formula card. Supports `?family=` |
| `/workshops/` | `out/workshops/index.html` | Le Marais workshop booking flow: format, calendar, time slots, party size, add-ons and confirmation |
| `/404`        | `out/404.html`             | Branded not-found page                                                                    |
| `/icon.svg`   | `out/icon.svg`             | Favicon                                                                                   |

The **Atelier Bag / Saved Formulas** drawer is available from the header on every route and
persists to `localStorage`.

## Deploying to Cloudflare Pages

Create a Pages project connected to this repository with these settings:

| Setting                | Value           |
| ---------------------- | --------------- |
| Framework preset       | `None` (or Next.js (Static HTML Export)) |
| Build command          | `npm run build` |
| Build output directory | `out`           |
| Node.js version        | `20` (set `NODE_VERSION=20` as an environment variable, or rely on `.nvmrc`) |

Optional: set `NEXT_PUBLIC_SITE_URL` (for example `https://maison-verre.pages.dev`) so canonical
and Open Graph URLs point to the deployed origin.

`next.config.ts` uses `output: "export"` with `trailingSlash: true`, so every route emits a
`<route>/index.html` that Cloudflare Pages serves without rewrites. Pages serves
`out/404.html` automatically for unknown paths.

## Accessibility and motion

- WCAG AA colour contrast across alabaster, surface and espresso sections. Form-control
  boundaries use `--border-control`, which is at least 3:1.
- One `<h1>` per route, semantic landmarks, a skip link, and a 2px `--accent-brass`
  `:focus-visible` ring.
- `aria-live="polite"` on filter counts, prices and toasts. Interactive targets are at least
  44px tall.
- Micro-interactions use a single `150ms ease` (`--motion-micro` / `--ease-micro`).
  `prefers-reduced-motion: reduce` disables all non-essential transitions and animations.

## Project structure

```
src/
  app/          routes (/, /create/, /workshops/, not-found, icon.svg)
  components/   Header, Footer, drawers, hero, collection, scent studio, booking flow, bottle SVG
  context/      AtelierContext — bag and saved formulas (localStorage)
  data/         fragrances, notes, workshops, studio options (sample data)
  lib/          SEO helpers
  styles/       tokens.css (design tokens), globals.css
```

_Fictional brand and sample data. Concept showcase, not a real shop._
