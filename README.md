# Zyentic — Considered Luxury, Quietly Made

Zyentic is a full-stack luxury fashion house storefront: an editorial React
interface paired with a FastAPI and SQLite backend that handles JWT
authentication, a seeded catalog, newsletter subscriptions, client inquiries,
and server-priced orders.

| Layer    | Technology                                                                 |
| -------- | -------------------------------------------------------------------------- |
| Frontend | TanStack Start + TanStack Router, React 19, Vite 7, Tailwind CSS 4, Framer |
| Backend  | FastAPI, SQLAlchemy 2, Pydantic 2, SQLite                                  |
| Auth     | Argon2 password hashing (`pwdlib`) and HS256 JWTs (`PyJWT`)                |
| Tooling  | npm, ESLint, Prettier, TypeScript, pytest, GitHub Actions                  |

[![CI](https://github.com/Sohail-AI-Architect/zentic-luxury-canvas/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/zentic-luxury-canvas/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-166534)](LICENSE) ![React](https://img.shields.io/badge/React-155e75) ![FastAPI](https://img.shields.io/badge/FastAPI-155e75)

## Try the demo

Browse a product and inspect the cart. The authentication and API sections explain how the backend restores sessions and calculates order totals.

[Open the demo](https://zentic-luxury-canvas.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/zentic-luxury-canvas/actions)

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    UI["React 19 storefront<br/>TanStack Router"]
    LS[("localStorage<br/>JWT, bag, wishlist")]
  end

  subgraph Backend["FastAPI backend (backend/app)"]
    Routers["REST routers<br/>auth, catalog, engagement"]
    Security["Argon2 hashing<br/>PyJWT HS256"]
    ORM["SQLAlchemy ORM"]
  end

  DB[("SQLite")]

  UI <--> LS
  UI -->|"fetch /api/* and Bearer token"| Routers
  Routers --> Security
  Routers --> ORM
  ORM --> DB
```

In development, Vite serves the frontend on `http://127.0.0.1:5173` and proxies
`/api` and `/health` to the FastAPI server on `http://127.0.0.1:8000`. The same
proxy is configured for `npm run preview` on port `4173`. For a split
deployment, set `VITE_API_BASE_URL` to the backend origin and add the frontend
origin to the backend's `CORS_ORIGINS`.

## Repository layout

```text
.
├── .github/workflows/ci.yml        # 3 required CI jobs
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app factory, CORS, validation handler
│   │   ├── config.py               # Settings and JWT secret policy
│   │   ├── database.py             # SQLAlchemy engine/session wrapper
│   │   ├── models.py               # User, Product, Inquiry, NewsletterSubscriber, Order
│   │   ├── schemas.py              # Pydantic request/response contracts
│   │   ├── security.py             # Password policy/hash and JWT helpers
│   │   ├── dependencies.py         # Required and optional Bearer auth
│   │   ├── seed.py                 # Deterministic 10-piece catalog seed
│   │   └── routers/                # auth.py, catalog.py, engagement.py
│   ├── tests/                      # pytest suite
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── .env.example                # Placeholders only
├── public/                         # Favicon, manifest, robots.txt, OG image
├── scripts/ci_hygiene.py           # Repository standards check
└── src/
    ├── components/                 # Shell, navbar, footer, drawers, modals
    ├── context/                    # AuthContext, StoreContext
    ├── lib/                        # API client, catalog data, validation, formatting
    ├── routes/                     # /, /signin, /signup, root route
    └── styles.css                  # Tailwind theme and base styles
```

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [backend/.env.example](backend/.env.example) | `APP_ENV` | |
| [backend/.env.example](backend/.env.example) | `DATABASE_URL` | |
| [backend/.env.example](backend/.env.example) | `JWT_SECRET_KEY` | |
| [backend/.env.example](backend/.env.example) | `ACCESS_TOKEN_EXPIRE_MINUTES` | |
| [backend/.env.example](backend/.env.example) | `CORS_ORIGINS` | |

</details>

## Quick start

Prerequisites: Node.js `>=20.19` (npm 11 is the canonical package manager) and
Python 3.12.

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
```

On Windows PowerShell, create the environment with
`python -m venv .venv` and install the same requirements.

Create the local environment file and set a real signing key:

```bash
cp .env.example .env             # Windows PowerShell: Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Paste the generated value into `JWT_SECRET_KEY` in `backend/.env`. The
placeholder value copied from `.env.example` is deliberately rejected by the
settings validator. Never commit `backend/.env`.

Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

The database tables are created and the catalog is seeded on startup. Check
the service at `http://127.0.0.1:8000/health`; interactive OpenAPI docs are at
`http://127.0.0.1:8000/docs`.

### 2. Frontend

From the repository root:

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. No frontend `.env` is required for local
development because Vite proxies API calls to port `8000`.

### Environment variables

| Variable                      | Scope    | Required       | Purpose                                                                                     |
| ----------------------------- | -------- | -------------- | ------------------------------------------------------------------------------------------- |
| `APP_ENV`                     | Backend  | No             | `development` (default), `test`, or `production`. Production requires an explicit JWT key.  |
| `DATABASE_URL`                | Backend  | No             | SQLAlchemy URL. Defaults to `sqlite:///` plus `backend/zentic.db`.                          |
| `JWT_SECRET_KEY`              | Backend  | Production yes | Random secret of at least 32 characters used to sign JWTs. No default exists in production. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Backend  | No             | Token lifetime in minutes; default `10080` (7 days), bounded between 5 and 129600.          |
| `CORS_ORIGINS`                | Backend  | No             | Comma-separated allowed browser origins. Defaults to localhost ports `5173` and `4173`.     |
| `VITE_API_BASE_URL`           | Frontend | No             | Backend origin for split deployments. Empty uses same-origin (the Vite proxy locally).      |
| `VITE_API_PROXY_TARGET`       | Vite dev | No             | Proxy target for `/api` and `/health`; defaults to `http://127.0.0.1:8000`.                 |
| `VITE_SITE_URL`               | Frontend | No             | Public site origin used to build absolute Open Graph and Twitter image URLs.                |

`backend/.env.example` contains placeholder values only. In local development
or test mode an unset `JWT_SECRET_KEY` generates an ephemeral random secret
per process; production mode refuses to start without a strong explicit key.

## Authentication flow

1. **Sign up** — `/signup` validates full name, email, password strength
   (minimum 8 characters with at least one letter and one digit), and password
   confirmation inline. It calls `POST /api/auth/signup`. The backend
   normalizes the email, rejects duplicates with `409`, hashes the password
   with Argon2, stores the user, and returns a signed JWT plus a safe profile.
2. **Sign in** — `/signin` calls `POST /api/auth/signin`. Invalid credentials
   return `401` with a generic message, while the backend still performs a
   dummy hash verification for unknown emails to reduce timing differences.
3. **Session state** — `AuthContext` stores the JWT in `localStorage` under a
   versioned key and keeps the profile in memory. It never stores passwords.
4. **Refresh restore** — on page load, `AuthContext` reads the stored token and
   calls `GET /api/auth/me` with `Authorization: Bearer <token>`. A valid token
   restores the signed-in header; a missing, invalid, or expired token clears
   storage and returns the visitor to the anonymous state.
5. **Header behavior** — when signed out, the header shows **Sign In** (and a
   Sign In icon on narrow screens). When signed in, it shows the user's
   initials in an avatar plus their first name; the account menu exposes their
   full name, email, and **Sign Out**. Signing out clears the local token and
   in-memory profile.
6. **Optional linking** — inquiries, newsletter subscriptions, and orders
   accept an optional Bearer token. Anonymous requests are accepted; a present
   but invalid Authorization header returns `401`. Authenticated submissions
   store `user_id` so orders are linked to the account.

The frontend uses inline field errors, form-level alerts rendered in the page,
disabled/loading button states, and focus-managed dialogs. No browser
`alert()` is used.

## API reference

Base URL locally: `http://127.0.0.1:8000`. All request and response bodies are
JSON. Validation failures return `400` with a human-readable string `detail`
(for example `{"detail": "email: value is not a valid email address"}`).
Protected endpoints expect `Authorization: Bearer <token>`.

### Auth

| Method | Path               | Auth   | Success            | Errors                                                |
| ------ | ------------------ | ------ | ------------------ | ----------------------------------------------------- |
| POST   | `/api/auth/signup` | Public | `201` auth payload | `400` validation/weak password, `409` duplicate email |
| POST   | `/api/auth/signin` | Public | `200` auth payload | `400` validation, `401` invalid credentials           |
| GET    | `/api/auth/me`     | Bearer | `200` user profile | `401` missing/malformed/invalid/expired token         |

`POST /api/auth/signup` request:

```json
{
  "full_name": "Amina Noor",
  "email": "amina@example.com",
  "password": "<at-least-8-chars-letter-and-number>"
}
```

`POST /api/auth/signup` and `POST /api/auth/signin` response (`201` and `200`):

```json
{
  "access_token": "<signed-jwt>",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "full_name": "Amina Noor",
    "email": "amina@example.com",
    "created_at": "2026-01-01T12:00:00Z"
  }
}
```

`POST /api/auth/signin` request: `{"email": "amina@example.com", "password": "..."}`.

`GET /api/auth/me` response is the `user` object above. The `hashed_password`
column is never serialized. Unauthorized responses include
`WWW-Authenticate: Bearer` and a detail such as `Invalid or expired token.`

### System and catalog

| Method | Path            | Auth   | Success            | Notes                                                       |
| ------ | --------------- | ------ | ------------------ | ----------------------------------------------------------- |
| GET    | `/health`       | Public | `200` status JSON  | `{"status":"ok","service":"zyentic-api","version":"1.0.0"}` |
| GET    | `/api/products` | Public | `200` product list | Seeded catalog of 10 pieces across 7 categories             |

Each product contains `id`, `name`, `slug`, `category`, `description`, `price`
(integer USD), and `image_key`. The frontend maps `image_key` to bundled
images and keeps a local fallback catalog for resilience.

### Engagement and orders

| Method | Path              | Auth            | Success                                    | Errors                                                                 |
| ------ | ----------------- | --------------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| POST   | `/api/newsletter` | Public/optional | `201` subscribed, `200` already subscribed | `400` invalid email, `401` invalid present token                       |
| POST   | `/api/inquiries`  | Public/optional | `201` inquiry received                     | `400` validation, `401` invalid present token                          |
| POST   | `/api/orders`     | Public/optional | `201` order pending                        | `400` empty/unknown items or totals limit, `401` invalid present token |

- **Newsletter** — request `{"email": "reader@example.com"}`. Response includes
  `id`, `email`, and `status` (`subscribed` or `already_subscribed`). Email
  matching is case-insensitive.
- **Inquiries** — request `name` (2–100 chars), `email`, and `message`
  (10–2000 chars). Response includes `id`, optional `user_id`, normalized
  fields, `status: "received"`, and `created_at`.
- **Orders** — request `customer_name`, `customer_email`, `shipping_address`
  (8–500 chars), and a non-empty `items` array of
  `{"product_id": <int>, "quantity": <1-99>}`. Duplicate product IDs are
  merged, each product must exist, and the total is computed on the server from
  catalog prices. Response includes `id`, optional `user_id`, customer fields,
  priced `items` (`product_id`, `name`, `unit_price`, `quantity`,
  `line_total`), `total`, `status: "pending"`, and `created_at`.

## Storefront behavior

- **Navigation and search** — category links in the header, category cards,
  and footer jump to the collection and apply filters. The header search filters
  the catalog live and scrolls to the collection on submit.
- **Filtering** — the collection shows category tabs for All plus all seven
  categories, a live result count, an empty state with Clear filters, and a
  View all pieces reset.
- **Bag** — add from product cards or the wishlist, adjust quantities, remove
  items, review subtotal, then check out with validated contact and shipping
  details. Orders are persisted through `POST /api/orders` and linked to the
  signed-in user when available.
- **Wishlist** — heart buttons toggle saved pieces; the wishlist drawer lists
  saved items and can move them into the bag.
- **Footer** — newsletter form posts to `/api/newsletter`, "Write to the
  atelier" opens the inquiry modal posting to `/api/inquiries`, and Privacy,
  Terms, and Cookies open inline legal dialogs instead of dead links.
- **Persistence** — cart and wishlist are stored in `localStorage`; catalog
  loading falls back to bundled product data if the API is unavailable.
- **Accessibility** — skip link, semantic landmarks, labeled forms, visible
  focus styles, `aria-expanded`/`aria-pressed` states, Escape-closable dialogs
  with focus restoration, reduced-motion support, and horizontal overflow
  clipping.

## Testing and quality checks

Run all checks from the repository root:

```bash
python scripts/ci_hygiene.py
npm run lint
npm run typecheck
npm run build
```

Run the backend suite from `backend/`:

```bash
pytest
```

The pytest suite covers signup success with hash verification, duplicate email
`409`, weak password `400`, invalid input, sign-in success and failure paths,
`/api/auth/me` with valid, missing, malformed, forged, and expired tokens,
`/health`, the seeded catalog, newsletter and inquiry persistence, optional
user linking, and order pricing/linking errors.

Continuous integration runs on pushes and pull requests to `main` with exactly
three jobs:

1. **Repository hygiene** — runs `python scripts/ci_hygiene.py` to verify
   required files, absence of forbidden lockfiles/boilerplate, UTF-8 without
   BOM, LF endings, trailing newlines, no conflict markers, placeholder-only
   env examples, docs/CI invariants, and secret-like patterns (failures report
   locations only, never values).
2. **Frontend checks** — `npm ci`, `npm run lint`, `npm run typecheck`,
   `npm run build`.
3. **Backend tests** — installs `backend/requirements-dev.txt` and runs
   `pytest` in `backend/`.

## Security notes

- `JWT_SECRET_KEY` is configuration, never source code. Production mode fails
  fast if it is missing, short, or contains a placeholder marker.
- Password hashes use Argon2 via `pwdlib` and never leave the backend.
- Order totals are authoritative on the server; the client cannot set prices.
- Only essential storefront state is kept in browser storage.
- Do not commit `backend/.env`, database files, or tokens. See
  [SECURITY.md](SECURITY.md) for responsible disclosure.

## License

Released under the [MIT License](LICENSE).
