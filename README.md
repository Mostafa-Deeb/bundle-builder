# Bundle Builder

A React prototype of a multi-step security-system bundle builder with a live review panel, built from the EcomExperts Figma design.

Shoppers pick cameras, a plan, sensors and accessories in a 4-step accordion. The "Your security system" panel updates as they go, and "Save my system for later" keeps their setup across reloads.

## Getting started

Requirements: Node.js 20.19 or newer (`.nvmrc` pins 22) and npm.

```bash
npm ci          # or: npm install
npm run dev     # http://localhost:5173
```

| Script               | What it does                                       |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the dev server                               |
| `npm run build`      | Type-check (`tsc -b`) and build to `dist/`         |
| `npm run preview`    | Serve the production build                         |
| `npm test`           | Run the test suite once (Vitest + Testing Library) |
| `npm run test:watch` | Run tests in watch mode                            |
| `npm run lint`       | Lint with oxlint                                   |
| `npm run format`     | Format with Prettier (`format:check` to verify)    |

CI (GitHub Actions) runs lint, the format check, the tests and the build on every push and pull request.

## What's built

- **4-step accordion.** Step 1 is open on load. Each header shows "STEP X OF 4", an icon, the title, a "N selected" count (distinct products in that step) and a chevron. "Next: …" opens the following step.
- **Product cards.** Optional "Save X%" badge (calculated from the prices), image, title, description, Learn More, color chips, quantity stepper, and struck/current prices. A card with a quantity gets the selected border.
- **Per-color quantities.** Every color is tracked separately. The card's stepper edits the selected color, so "add 2 White, switch to Black" shows 0 while White ×2 stays in the panel.
- **Live review panel.** Lines are grouped under Cameras, Sensors, Accessories and Plan, one line per color. Each line has its own stepper, kept in sync with the cards. Below the lines: shipping, the satisfaction badge, financing, totals with savings, Checkout (placeholder message) and "Save my system for later".
- **Data-driven.** Everything renders from [`src/data/catalog.json`](src/data/catalog.json). The seed reproduces the design on first load, including the pre-filled sensors, accessory and plan.
- **Save for later.** The system (quantities and selected colors) is saved to `localStorage` and restored on the next visit.
- **Responsive.** Desktop follows Frame 1735, tablet follows Frame 1736 and phones follow the iPhone frame (see [Layouts](#layouts)).

## How it works

### State

```ts
interface SelectionState {
  selection: Record<string, number> // 'cam-v4:white' → 2, 'duo-cam-doorbell' → 1
  activeVariants: Record<string, string> // 'cam-v4' → 'black' (missing = first color)
}
```

- **One line key per color.** Products with colors use `productId:variantId`, the others just `productId`. A line at 0 is removed, so every key in `selection` is selected.
- **Everything else is derived.** Totals, "N selected", panel lines and each card's quantity are computed from these two maps, so nothing can get out of sync.
- **A pure reducer** ([`src/state/selection.ts`](src/state/selection.ts)) holds the rules: quantities are clamped (0–99, the plan 0–1), the required Sense Hub is locked, invalid keys are ignored, and nothing is mutated. Selectors (`cardKeyOf`, `selectedCount`, `reviewGroups`) and pricing (`computeTotals`, in cents) live next to it, with no React involved.
- **React layer.** `SelectionProvider` wraps the reducer in `useReducer` and shares it through context. Components use small hooks (`useProductCard`, `useLineStepper`, `useSelectedCount`, `useReview`) and never build keys or dispatch actions themselves. Card and panel steppers stay in sync because they dispatch the same key to the same reducer.
- **Persistence** ([`src/state/persistence.ts`](src/state/persistence.ts)). The saved payload is versioned. On load it is treated as untrusted: bad JSON or an old version counts as "nothing saved", unknown products and colors are dropped, and quantities are clamped. If storage is blocked (private mode, quota), the app says so instead of failing silently.

### Project structure

```
src/
  data/          catalog.json (products, steps, seed) + integrity tests
  state/         reducer + selectors, provider + hooks, persistence, save hook
  lib/           line keys, totals, discount %, class-name helper
  components/
    Builder/        accordion and step sections
    ProductCard/    card with badge, chips, stepper and prices
    ColorChips/  QuantityStepper/  Price/  ProductImage/
    ReviewPanel/    panel, review lines, plan row
    ErrorBoundary/  fallback screen with "Try again" / "Start over"
  styles/tokens.css  colors, radii and font from Figma
```

Styling uses CSS Modules with design tokens from the Figma file. I chose them over a utility framework because the design has many exact values (19.5px, 0.6px letter spacing, 70% strokes), and plain CSS keeps those readable next to the Figma layer names in the comments.

## Layouts

| Width      | Reference           | Layout                                                                                                                                        |
| ---------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ 1180px   | Frame 1735          | Builder (768px) and review panel (399px) side by side, panel sticky. Cards 2 per row, horizontal.                                             |
| 641–1179px | Frame 1736          | Builder above the panel. Vertical cards at 224.6px in centered rows. Panel split into the system (left) and the summary (right) at 552 : 486. |
| ≤ 640px    | iPhone 13 & 14 - 35 | Full-width steps and panel, "Let's get started!" heading, one card per row.                                                                   |

Desktop measurements were checked against the Figma values with a script (column positions, card sizes, spacing, font sizes and colors).

## Decisions and tradeoffs

- **The Figma total doesn't match its own prices.** The panel shows Wyze Cam Pan v3 ×2 at $47.98, but the card price is $34.98 each ($69.96). Totals are calculated from the product data, so the first load shows **$209.87** (was $260.79, saving $50.92) instead of $187.89.
- **Font.** The design uses Gilroy and TT Norms Pro, which are commercial. I used Gantari (bundled through `@fontsource`), the closest free match in text width, so line breaks stay close to the design. Swapping in licensed Gilroy is a one-line change in `tokens.css`.
- **Undesigned states.** Steps 2–4 and the mobile open step have no design, so they reuse the card layout. The plan has no product photo, so its logo is shown as an icon tile. The plan, sensor and microSD descriptions are placeholders, and Learn More links point to `#`.
- **Inconsistencies in the Figma file** were normalized:
  - The two selected cards use a 19px image gap and the others 13px. I used 13px everywhere so cards don't shift when selected.
  - The minus button looks disabled on Cam v4 at quantity 1. It stays enabled, because going from 1 to 0 is how a shopper removes an item.
- **Chips.** The active chip is only highlighted on selected cards, as in the design. Panel lines show the color name only when two colors of the same product are in the system.
- **Quantity limits.** 99 per line, and one plan per system (it's a subscription).
- **Plan row without a stepper.** The brief says every review-panel line has its own quantity stepper, but the Figma plan row ("Cam Unlimited") has none. A monthly plan only makes sense once per system, so I followed the design. The plan can still be added or removed from its card in Step 2, where the stepper goes from 0 to 1.
- **Financing.** "As low as $X/mo" is the live total over 12 months. The design's $19.19 is a static number that would go stale as soon as the total changes.
- **Panel padding.** Figma's desktop panel has 20px padding on the left and 29px on the right (its inner frame is 390px inside 399px). I kept that on desktop and made it symmetric on tablet and mobile.
- **Tablet card rows.** Tablet cards use Frame 1736's exact card width (224.6px), so a row holds 2–4 cards depending on the screen. Frame 1736 shows 5 in a row because it is laid out inside a 1440px page. Fitting 5 at that width needs a window of about 1245px, which is beyond the tablet range, so I kept the exact card size rather than shrinking cards to force 5 per row.
- **What "save" stores.** Quantities and the selected color on each card. Which accordion step is open isn't saved, since that's navigation rather than part of the system.
- **Memoization.** I didn't add `React.memo` / `useCallback` across components. A click takes about one frame (≈18ms) from click to paint in the production build, and every card reads the shared context anyway, so memoizing them wouldn't skip renders. Memoization is used where it pays off: the reducer, the context value and the derived review data.

## Testing

74 tests (Vitest + Testing Library):

- **Reducer and selectors:** per-color quantities, clamping, locked items, "N selected", panel grouping and line amounts.
- **Pricing:** seeded totals, discount badges, cent rounding.
- **Components:** accordion behavior, card states, chip/stepper binding, panel sync in both directions, plan and Sense Hub rules, Checkout.
- **Persistence:** round trip, corrupted or old data, invalid entries, blocked storage, and the full flow (configure, save, reload, restored).
- **Catalog integrity:** unique ids, categories, prices, every image file exists, valid seed.
- **Error boundary:** fallback screen, "Try again", "Start over" clearing the saved system.

## Not done / next steps

- **Bonus API.** The catalog is a local JSON file; serving it from a small backend wasn't built.
- **Real fonts.** Gilroy and TT Norms Pro need a license.
- **End-to-end tests.** A Playwright run of save, reload and restore in real browsers. Only Chrome was checked by hand.
- **Larger catalogs.** With hundreds of products I'd add the React Compiler and give each card its own store subscription (`useSyncExternalStore` or a selector-based store), so a click only re-renders the affected card.
- **Checkout and Learn More** are placeholders in this prototype.
