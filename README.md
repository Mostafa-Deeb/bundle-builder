# Bundle Builder

[![CI](https://github.com/Mostafa-Deeb/bundle-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/Mostafa-Deeb/bundle-builder/actions/workflows/ci.yml)

A React prototype of a multi-step security-system bundle builder with a live review panel, built from the EcomExperts Figma design.

**Live demo:** https://bundle-builder-mostafa.netlify.app (catalog API: [`/api/catalog`](https://bundle-builder-mostafa.netlify.app/api/catalog))

## Getting started

Requirements: Node.js 22.12 or newer (`.nvmrc` pins 22; with nvm, run `nvm use`). No environment variables or other services are needed.

```bash
git clone https://github.com/Mostafa-Deeb/bundle-builder.git
cd bundle-builder
npm ci
npm run dev     # open http://localhost:5173
```

The dev server also serves the catalog API at `/api/catalog`, so nothing else needs to run.

| Script                          | What it does                                     |
| ------------------------------- | ------------------------------------------------ |
| `npm run dev`                   | Dev server, including `GET /api/catalog`         |
| `npm run build` / `preview`     | Type-check and build to `dist/`, then serve it   |
| `npm test`                      | Vitest + Testing Library (82 tests)              |
| `npm run test:e2e`              | Playwright in Chromium, Firefox, WebKit + phones |
| `npm run lint` / `format:check` | oxlint / Prettier                                |

CI (GitHub Actions) runs lint, the format check, the unit tests, the build and the end-to-end tests on every push.

**Supported browsers:** Chrome/Edge 111+, Firefox 114+, Safari 16.4+ (macOS and iOS), which is Vite's "Baseline Widely Available" build target. The end-to-end tests run the main flows (seeded load, per-color quantities, card/panel sync, accordion, save and reload, API failure and retry, layouts from 320px to 1440px) in Chromium, Firefox and WebKit, plus Pixel 7 and iPhone 13 emulation. Before the first `npm run test:e2e`, download the browsers once with `npx playwright install --with-deps` (on Linux, `--with-deps` installs system libraries and asks for sudo).

## Overview

- **Builder:** a 4-step accordion (Step 1 open on load, "N selected" = distinct products, "Next: …" button). Cards show a badge calculated from the prices, image, description, color chips, a stepper and prices, plus a selected state.
- **Per-color quantities:** each color has its own count. The card's stepper edits the selected color, and the review panel lists every color with a quantity as its own line.
- **Review panel:** grouped lines with their own steppers, synced with the cards, plus shipping, guarantee, financing, totals, savings, Checkout (placeholder) and "Save my system for later" (`localStorage`, restored on the next visit).
- **Data and API (bonus):** everything renders from [`src/data/catalog.json`](src/data/catalog.json), served at `GET /api/catalog`. That's a Netlify Function in production ([`netlify/functions/catalog.mts`](netlify/functions/catalog.mts)) and a Vite middleware in dev and preview, so a clean clone needs no extra tools. The app shows loading and error/retry states.
- **Layouts:** desktop ≥ 1180px follows Frame 1735, tablet 641–1179px follows Frame 1736 (vertical cards, split panel), phones follow the iPhone frame.

**State:** two maps in a pure reducer ([`src/state/selection.ts`](src/state/selection.ts)). `selection` holds the quantity per line (`'cam-v4:white' → 2`) and `activeVariants` holds the chip each card is on. Totals, counts and panel lines are derived from them, and components use small hooks on top of `useReducer` + context. Saved data is versioned and cleaned on load.

**Styling:** CSS Modules with design tokens from Figma (`src/styles/tokens.css`).

## Decisions and tradeoffs

- **Figma's total doesn't match its prices.** The panel shows Pan v3 ×2 at $47.98, but the card says $34.98 each. Totals come from the data, so the first load shows **$209.87** (was $260.79, saving $50.92) instead of $187.89.
- **Font:** Gilroy and TT Norms Pro are commercial, so I used Gantari (`@fontsource`), the closest free match in width. Card descriptions use 0.5px letter spacing (Figma: 0.6px for Gilroy), so line breaks are the same in every engine.
- **Undesigned states:** steps 2–4 and the mobile open step reuse the card layout, and the plan's logo is shown as an icon tile. The plan, sensor and microSD descriptions and the Learn More links are placeholders.
- **Plan row without a stepper.** The brief says every panel line has a stepper, but the Figma plan row has none, and a monthly plan only makes sense once. The plan is limited to 1 and can be added or removed from its card in Step 2.
- **Figma inconsistencies, normalized:** a 13px image gap on every card (Figma uses 19px on selected cards only), and the minus button stays enabled at 1 so 1 → 0 removes an item.
- **Chips:** the active chip is highlighted only on selected cards, as in the design. Panel lines show the color only when two colors of a product are present.
- **Financing** is the live total over 12 months (Figma's $19.19 is static). **Quantities** are capped at 99.
- **Tablet rows:** cards keep Frame 1736's exact 224.6px width, so a row holds 2–4. The frame's 5-in-a-row sits in a 1440px page and would need a ~1245px window.
- **Panel padding** is 20/29px on desktop as in Figma (390px inner frame in a 399px panel), and symmetric elsewhere.
- **Save** stores quantities and selected colors, not which step is open.
- **No blanket memoization:** a click takes about one frame (≈18ms) to paint in production, and every card reads the shared context anyway. `useMemo` is used for the reducer, the context value and the derived review data.

## Not done / next steps

- Licensed Gilroy and TT Norms Pro fonts.
- For large catalogs: the React Compiler and per-card store subscriptions, so a click re-renders only the affected card.
- Checkout and Learn More are placeholders.
