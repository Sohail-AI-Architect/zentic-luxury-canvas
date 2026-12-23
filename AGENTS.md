# Agent and Maintainer Guide

This file gives coding agents and maintainers the durable rules for working in
this repository.

## Project map

- `src/routes/` holds TanStack Start file routes: `/`, `/signin`, `/signup`.
- `src/components/` holds the storefront shell, navbar, footer, drawers, and
  modals. Do not reintroduce the removed shadcn-style `src/components/ui/`
  boilerplate unless a concrete feature needs it.
- `src/context/AuthContext.tsx` owns JWT persistence and session restoration.
- `src/context/StoreContext.tsx` owns the catalog, filters, cart, wishlist,
  and drawer state.
- `src/lib/api.ts` is the typed fetch client; `src/lib/products.ts` maps
  backend `image_key` values to bundled assets.
- `backend/app/main.py` creates the FastAPI application. Routers live in
  `backend/app/routers/`, SQLAlchemy models in `models.py`, and Pydantic
  contracts in `schemas.py`.
- `backend/tests/` holds pytest coverage for auth, health, catalog, and form
  persistence.

## Commands

Run from the repository root unless noted:

```bash
python scripts/ci_hygiene.py
npm run lint
npm run typecheck
npm run build
cd backend && pytest
```

For local full-stack work, start the backend with
`uvicorn app.main:app --reload --port 8000` from `backend/`, and
`npm run dev` from the root. Vite proxies `/api` and `/health` to port 8000.

## Non-negotiable invariants

- Never print, log, or commit secrets, JWT signing keys, passwords, or live
  tokens. `backend/.env.example` is placeholders only.
- `JWT_SECRET_KEY` must come from the environment. Production refuses to start
  without an explicit strong secret; local/test may generate an ephemeral one.
- Store only Argon2 password hashes. Never return `hashed_password` from any
  endpoint or schema.
- `GET /api/auth/me` requires `Authorization: Bearer <token>` and returns
  `401` with `WWW-Authenticate: Bearer` for missing, malformed, invalid,
  expired, or forged tokens.
- Inquiry, newsletter, and order endpoints accept anonymous requests but
  reject a present invalid Authorization header with `401`. Orders link to
  the authenticated user when signed in and always compute totals server-side.
- Signup duplicate email returns `409`; weak passwords and validation errors
  return `400` with a string `detail`. Invalid sign-in returns `401`.
- The frontend must restore the session through `GET /api/auth/me` on refresh,
  show user initials/name and a Sign Out action when signed in, and use inline
  errors and loading states only. No `alert()` calls.
- Keep fonts loaded through `<link>` tags in the root route, never through a
  CSS `@import`, so Vite emits no ordering warnings.
- Use npm only (`package-lock.json` is the single lockfile). Do not add Bun,
  Yarn, or pnpm lockfiles.
- Do not edit `src/routeTree.gen.ts` manually.
- Keep all text files UTF-8 without BOM, LF line endings, and a trailing
  newline. Run Prettier for frontend files.
- The CI workflow must retain exactly three jobs: Repository hygiene,
  Frontend checks, and Backend tests.
