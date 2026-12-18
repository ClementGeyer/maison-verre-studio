# Maison Verre — Studio

Concept showcase for a fictional Parisian perfumery & private scent atelier.
Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (strict)** and plain **CSS Modules**,
exported as a fully static site for **Cloudflare Pages**.

## Scripts

| Command             | Description                                   |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Local dev server                              |
| `npm run build`     | Static export to `out/`                       |
| `npm run lint`      | ESLint (`eslint-config-next`)                 |
| `npm run typecheck` | `tsc --noEmit`                                |

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `out`
- Node version: `20` (see `.nvmrc`)

## Structure

```
src/
  app/          routes (/, /create/, /workshops/, not-found, icon.svg)
  components/   Header, Footer, shared placeholders
  context/      AtelierContext — bag & saved formulas (localStorage)
  data/         fragrances, notes, workshops (sample data)
  lib/          SEO helpers
  styles/       tokens.css, globals.css
```

_Fictional brand & sample data._
