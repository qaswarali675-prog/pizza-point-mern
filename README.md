# Pizza Point — Online Food Ordering & Restaurant Management

A full-stack MERN food ordering system: customers browse the menu, customize items, and place delivery/takeaway orders; the restaurant manages orders, catalog, deals, reports, and settings from a protected admin panel.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB (local or MongoDB Atlas)
- **Auth:** JWT in HttpOnly cookie (`admin_token`), bcrypt password hashing
- **Security:** Helmet, origin-restricted CORS, express-rate-limit, express-validator, server-side pricing, order idempotency

## Project Structure

```
pizza-shop/
├── src/                  # React frontend (customer site + admin panel in src/admin/)
│   ├── services/         # API clients (apiClient, product/category/deal/order/settings services)
│   ├── context/          # Cart, Checkout, Toast, ShopSettings providers
│   └── admin/            # Admin dashboard pages, services, auth context
├── backend/
│   ├── src/
│   │   ├── controllers/  # Route handlers
│   │   ├── models/       # Mongoose models (Product, Deal, Order, Category, ShopSettings, Admin)
│   │   ├── routes/       # publicRoutes (/api/v1) and adminRoutes (/api/v1/admin)
│   │   ├── services/     # pricingService (authoritative pricing), orderService (idempotency)
│   │   ├── validators/   # express-validator rules
│   │   ├── middleware/   # auth, rate limits, error handling
│   │   └── seeds/        # seed.js (catalog), initAdmin.js (admin account), setAdminPassword.js
│   └── tests/            # vitest + supertest API tests
├── public/               # favicon, robots.txt, sitemap.xml
├── DEPLOYMENT.md         # Production deployment guide (Render + Vercel + Atlas)
└── vercel.json           # SPA rewrite for client-side routing
```

## Local Development

### Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (e.g. `mongodb://127.0.0.1:27017`) — or a MongoDB Atlas URI

### 1. Backend

```bash
cd backend
cp .env.example .env        # then fill in MONGODB_URI and JWT_SECRET
npm install
npm run seed                # optional: load demo catalog (idempotent)
npm run seed:admin          # optional: create default admin (see below)
npm run dev                 # starts API on http://localhost:5000
```

### 2. Frontend

```bash
cd ..                    # project root
cp .env.example .env     # VITE_API_BASE_URL=/api/v1 uses the Vite dev proxy
npm install
npm run dev              # starts site on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:5000` (override with `VITE_API_PROXY_TARGET`).

### Admin account

`npm run seed:admin` creates `admin@pizzapoint.com` with a default password **only if no admin exists**. Change it immediately via **Admin → Profile → Change Password**, or run `node src/seeds/setAdminPassword.js` for an interactive prompt.

## Available Scripts

| Location | Command | Purpose |
|---|---|---|
| root | `npm run dev` | Vite dev server |
| root | `npm run build` | Production build → `dist/` |
| root | `npm run lint` | oxlint |
| root | `npm run preview` | Preview production build |
| backend | `npm run dev` | nodemon API server |
| backend | `npm start` | Production API server |
| backend | `npm test` | vitest API tests (uses `pizza_point_test` DB) |
| backend | `npm run seed` / `seed:admin` | Idempotent seed scripts |

## Testing

```bash
cd backend && npm test     # 34 API tests: auth, validation, orders, status transitions
cd .. && npm run lint      # lint (warnings only)
npm run build              # production build verification
```

## Environment Variables

See `.env.example` (frontend) and `backend/.env.example` (backend). Never commit `.env` files — they are gitignored.

Key variables:

- `MONGODB_URI` — MongoDB connection string (local or Atlas)
- `JWT_SECRET` — strong random secret (min 32 chars in production; the server refuses weak secrets when `NODE_ENV=production`)
- `CLIENT_URL` / `CLIENT_URLS` — allowed frontend origin(s) for CORS
- `COOKIE_SAMESITE` — `lax` (default), `strict`, or `none` for cross-site deployments
- `TRUST_PROXY` — `1` when behind a proxy (defaults to `1` in production)
- `VITE_API_BASE_URL` — frontend API base; `/api/v1` in dev (proxied), absolute backend URL in production

## Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for step-by-step instructions: MongoDB Atlas setup, database migration/backup, Render backend deploy, Vercel frontend deploy, custom domains, HTTPS, and rollback.

## Notes

- All prices are calculated **server-side** (`pricingService.js`); the frontend never sends prices.
- Orders are idempotent via `idempotencyKey` — safe to retry submissions.
- Product/deal references accept both legacy numeric IDs and MongoDB `_id`s.
- Product images are external URLs (no local file uploads), so no persistent upload storage is required.
- Admin pages and cart/checkout routes are marked `noindex`; `robots.txt` disallows `/admin`.
