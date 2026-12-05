# Phase 0 Report — Repository Inspection & Implementation Plan

## 1. Current repository
- **New project.** No existing repository, `package.json`, or source code was found. Nothing to preserve or overwrite.
- Inputs reviewed: `SARTHAK_TRADERS_BUILD_PLAN.md` and the UI concept image.
- Environment: Node v22.23.5, npm 10.9.9.

## 2. Existing reusable code / dependencies
None.

## 3. Risks & observations
1. **Concept image ≠ confirmed rules.** The image shows "GST (18%)", a Stock column, a ₹20,000 paid / ₹12,450 balance sample, and WhatsApp sharing. The plan says GST, stock tracking and WhatsApp automation are *unconfirmed*. We will treat these as **configurable / pending-confirmation**, not hardcoded.
2. **Image inconsistencies** (not to be copied): duplicated "Customers"/"Reports" sidebar items, garbled text in the sample bill totals, and its sample numbers differ from the plan's reference sample (₹27,500 total, ₹15,000 paid, ₹12,500 balance). Plan values are used for tests.
3. **Money handling:** all amounts stored/calculated as integer paise; no floating-point for money.
4. **Logo/address/GSTIN:** placeholders only — never invented.
5. **WhatsApp:** prototype = share modal + download flow only; no claim of auto-send.
6. **Mobile-first:** required by owner — every component built responsive from the start.

## 4. Recommended frontend structure
```
client/src/
  app/ (routes, providers)
  components/ (common, layout, forms, tables, feedback)
  features/ (dashboard, products, customers, billing, payments, reports, settings)
  data/mock/
  lib/ (money, calculations, formatters)
  hooks/  styles/  utils/
```
Each feature has a `service` file wrapping mock data so it can be swapped for API calls later.

## 5. Proposed routes
| Route | Page | Phase |
|---|---|---|
| `/` | Dashboard | 2 |
| `/billing` | Bill list | 5 |
| `/billing/new` | Create bill | 6 |
| `/billing/:id` | Bill detail + invoice preview | 5 / 7 |
| `/products` | Products | 3 |
| `/customers`, `/customers/:id` | Customers | 4 |
| `/payments` | Payments / Outstanding | 8 |
| `/reports` | Reports | 9 |
| `/settings` | Settings | 9 |

## 6. Reusable components plan (Phase 1)
Button (primary/secondary/tertiary), IconButton, TextInput, SearchInput, Select, DateInput, Modal, ConfirmDialog, StatusBadge, StatCard, Table (→ cards on mobile), EmptyState, Skeleton, Toast, Pagination; layout: Sidebar (drawer on mobile), PageHeader, AppShell.

## 7. Dependency plan
| Package | Why | Phase |
|---|---|---|
| react, react-dom, vite, @vitejs/plugin-react | core | 1 |
| react-router-dom | routing | 1 |
| lucide-react | consistent icons | 1 |
| vitest, @testing-library/react, jsdom | calculation + component tests | 1 |
| eslint (+ react plugins) | lint | 1 |
| recharts | dashboard/report charts | 2 |
| PDF: browser print stylesheet first; `@react-pdf/renderer` or `html2pdf` decided in Phase 7 | invoice download | 7 |

Nothing is installed in Phase 0.

## 8. Commands (from Phase 1)
`npm install` · `npm run dev` · `npm run lint` · `npm test` · `npm run build` (all inside `client/`).

## 9. Phase 1 plan (concise)
1. Scaffold Vite + React (JSX) in `client/`.
2. Design tokens (navy / construction yellow / light grey; green-amber-red statuses), mobile-first breakpoints, focus styles.
3. AppShell: sidebar → drawer on mobile, active route state, text wordmark placeholder.
4. Build the reusable component set above.
5. Placeholder pages for all routes.
6. Tests + lint + build; check no horizontal overflow at 360/390/768/1280 px.

## Completion report
- **Phase completed:** 0
- **Files created:** `README.md`, `docs/PHASE_0_REPORT.md`, `docs/CLIENT_CONFIRMATIONS.md`, `docs/SARTHAK_TRADERS_BUILD_PLAN.md` (copy of provided plan)
- **Dependencies added:** none
- **Tests/lint/build:** not applicable — no code exists yet (nothing run, nothing claimed)
- **Known issues:** none; app cannot be "started" until Phase 1 scaffolds it
- **Later phases started:** no
