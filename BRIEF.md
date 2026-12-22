# Brief

<!-- One page max. Filled by Grok Bot, validated by Clément. Replace what is no longer true, do not append history. -->

## Project goal & audience

Concept showcase for **Maison Verre**, a fictional Parisian perfumery and private scent atelier, built as a portfolio showcase for Clément Geyer to demonstrate editorial design, interactive multi-step customization, and booking UX to prospective freelance clients.

## Stack

Next.js 16 (`^16.5.3`, App Router, `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`), React 19 (`^19.3.1`), TypeScript 6 (`strict`), ESLint 9 (`eslint-config-next`), plain CSS Modules, `next/font/google` (`Cormorant Garamond`, `DM Sans`, `JetBrains Mono`, self-hosted at build time), inline SVG & pure CSS imagery only, Node.js 20 (`.nvmrc`, `engines >=20.9.0`), scripts: `dev`, `build`, `start`, `lint`, `typecheck`.

## Current priorities, in order

1. Update `README.md` to replace remaining Cloudflare Pages notes and `maison-verre.pages.dev` example URL with Vercel static export settings (`npm run build`, output `out`, Node 20).
2. Keep the showcase stable and deployable on Vercel; no new features unless a `ready` issue is queued.

## Decisions made & why

- Static editorial & atelier routes (`/`, `/create/`, `/workshops/`, `/404`): Filterable signature collection with quick-view drawer, 4-step bespoke scent studio (`?family=`) with live bottle preview and printable formula card, and Le Marais workshop booking flow — all client-side with fictional sample data.
- Zero external media/APIs: Keeps the static export self-contained, fast, and maintenance-free.
- Branch discipline: All changes land on `debug`; Clément promotes `debug` to `main` by hand.

## What I do not want

- Real checkout, backend persistence, or third-party tracking.
- External image dependencies or heavy UI frameworks.
- Automated PRs or merges targeting `main`.
- Cloudflare Pages or `pages.dev` references left in workflows or docs.
