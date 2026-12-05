# Sarthak Traders — Billing & Business Management System

Frontend-first prototype (mock data only). Backend begins only after client approval.
Full requirements: `docs/SARTHAK_TRADERS_BUILD_PLAN.md`.

## Status
- Phase 0 — Repository inspection & plan: **delivered, awaiting approval**
- Phase 1 onward: not started

## Stack (frontend)
React + Vite, JavaScript/JSX (no TypeScript), React Router, Lucide icons, plain CSS (CSS variables + CSS Modules-free, mobile-first).

## Setup (available from Phase 1, when `client/` is scaffolded)
```bash
cd client
npm install
npm run dev      # start dev server
npm run lint     # lint
npm test         # unit/component tests (Vitest)
npm run build    # production build
```
Requires Node 18+ (checked with Node 22 / npm 10).

> No `client/` app exists yet — Phase 0 contains planning documents only.

## Rules
- Mobile-first, responsive on every page/component (app is mainly used on phones).
- No Brand field on products. Mock data only. No backend/DB/API in Part A.
- No unconfirmed GST/tax rules hardcoded — see `docs/CLIENT_CONFIRMATIONS.md`.
