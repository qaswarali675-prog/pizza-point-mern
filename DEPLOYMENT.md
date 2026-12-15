# Pizza Point — Production Deployment Guide

This guide takes Pizza Point from local development to a secure production deployment:

- **Frontend:** Vercel Hobby (React + Vite static build)
- **Backend:** Render Free Web Service (Node.js/Express)
- **Database:** MongoDB Atlas M0 Free
- **Source:** GitHub
- **Domain/HTTPS:** free automatic HTTPS from Vercel and Render; custom domain optional

> Nothing in this guide requires paid services for initial launch. Review each
> provider's terms before enabling any paid plan. Do not purchase a domain or
> upgrade hosting without the owner's approval.

---

## 0. Free Demo Deployment — Quickstart Checklist

Do these in order. Each step says exactly where to click and what to paste.

| # | Step | Where | Time |
|---|---|---|---|
| 1 | Push code to GitHub | github.com → New repository | 5 min |
| 2 | Create MongoDB Atlas M0 cluster + DB user + network access | cloud.mongodb.com | 10 min |
| 3 | Deploy backend on Render (root dir `backend`) | dashboard.render.com | 10 min |
| 4 | Seed Atlas + create admin from your terminal | local PowerShell/Git Bash | 5 min |
| 5 | Deploy frontend on Vercel (root = repo root) | vercel.com | 10 min |
| 6 | Set `VITE_API_BASE_URL` on Vercel, redeploy | Vercel dashboard | 3 min |
| 7 | Verify health, ordering, admin login | browser + curl | 10 min |

**Recommended auth setup for the free demo:** frontend on `*.vercel.app` and
backend on `*.onrender.com` are *cross-site*, so set `COOKIE_SAMESITE=none`
on Render (cookies are `Secure` automatically in production). See §8.

---

## 1. Prerequisites

- A GitHub account and this project pushed to a repository (see §2).
- Accounts on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), [Render](https://render.com), and [Vercel](https://vercel.com) — all have free tiers.
- Your restaurant's real details: address, phone, email, opening hours (entered later in **Admin → Settings**).

---

## 2. GitHub Repository Preparation

The project is **not yet a git repository** — initialize and push it:

```bash
cd "C:\Users\pc\Desktop\pizza shope\pizza-shop"
git init -b main
git add .
git commit -m "Pizza Point: customer ordering + admin panel (Phase 08)"
```

Then on github.com: **New repository** → name it e.g. `pizza-shop` → **Private**
(recommended) → Create. Then:

```bash
git remote add origin https://github.com/<you>/pizza-shop.git
git push -u origin main
```

> `.gitignore` already excludes `node_modules`, `dist`, `.env`, `.env.*`
> (except `.env.example`), logs, `cookies.txt`, `test-*.json`, coverage.
> Verified: only `.env.example` files are tracked — no real secrets.

If a secret was ever committed, rotate it immediately (new JWT secret, new DB password) — deleting the file does not remove it from history.

---

## 3. MongoDB Atlas Setup

1. Sign up at <https://www.mongodb.com/cloud/atlas> → **Build a Database**.
2. Choose the **M0 Free** cluster (shared, fine for launch; upgrade later if needed).
3. Set a database user: **Database Access → Add New Database User**.
   - Username: e.g. `pizza_point_app`
   - Password: generate a strong one and store it in a password manager.
   - Role: **Read and write to any database** (Atlas's simplest built-in role).
4. Network access: **Network Access → Add IP Address**.
   - For development: add your current IP (`Add Current IP Address`).
   - For Render: add `0.0.0.0/0` (Render uses dynamic outbound IPs on free/starter tiers). This allows connections from anywhere — acceptable because the DB user credentials are still required. For stricter security, use a paid Render static-IP add-on or MongoDB PrivateLink.
5. Get the connection string: **Connect → Drivers → Node.js**. It looks like:

   ```
   mongodb+srv://pizza_point_app:<password>@cluster0.xxxxx.mongodb.net/pizza_point?retryWrites=true&w=majority
   ```

   - Use database name **`pizza_point`** for production.
   - Create a separate database/user (or separate cluster) for staging/tests — the test suite uses `pizza_point_test`.
6. The connection string is a **backend secret only** — never put it in frontend env vars or commit it.

### Local backup (before any migration)

If you have data in local MongoDB worth keeping:

```bash
mongodump --db=pizza_point --out=./backups/$(date +%Y%m%d)
```

Restore with:

```bash
mongorestore --db=pizza_point ./backups/<folder>/pizza_point
```

---

## 4. Database Migration & Seeding

The seed scripts are **idempotent** — safe to run multiple times; they upsert by slug and never overwrite orders or admin credentials. Your **local database is untouched** — these commands only write to whatever `MONGODB_URI` points at.

### Option A — temporary env var (recommended, doesn't touch your `.env`)

Run from `backend/` in **Git Bash**:

```bash
cd backend
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pizza_point" npm run seed
ADMIN_NAME="Pizza Point Admin" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="YourStrongPassword123" \
  MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pizza_point" npm run seed:admin
```

Or in **PowerShell**:

```powershell
cd backend
$env:MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pizza_point"
npm run seed
$env:ADMIN_NAME="Pizza Point Admin"; $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="YourStrongPassword123"
npm run seed:admin
Remove-Item Env:MONGODB_URI, Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

Or in **cmd.exe**:

```cmd
cd backend
set MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pizza_point
npm run seed
set ADMIN_NAME=Pizza Point Admin
set ADMIN_EMAIL=you@example.com
set ADMIN_PASSWORD=YourStrongPassword123
npm run seed:admin
```

### Option B — point `.env` at Atlas temporarily

Edit `backend/.env`, set `MONGODB_URI` to the Atlas string, run `npm run seed` and
`npm run seed:admin`, then **revert `.env` back to `mongodb://127.0.0.1:27017/pizza_point`**
for local development. Don't forget to revert.

### What gets created

- `seed` → categories, products, deals, shop settings (upsert by slug — reruns are safe, existing records are updated in place, orders are never touched)
- `seed:admin` → creates an admin **only if zero admins exist** in that database. In production it **requires `ADMIN_PASSWORD`** — there is no default-password fallback when `NODE_ENV=production`.

Then immediately:

1. Log in to the deployed admin panel at `https://<frontend>/admin/login`.
2. **Admin → Profile → Change Password** if you used a temporary one.
3. **Admin → Settings** — enter real shop name, address, phone, email, opening hours, delivery fee, delivery areas.

Do **not** migrate local test/demo orders to production. Orders are customer data; only migrate them if the shop was already live elsewhere.

---

## 5. Backend Deployment (Render)

1. Push the repo to GitHub (see §2).
2. In Render: **New → Web Service → connect your GitHub repo**.
   - **Root directory:** `backend`
   - **Runtime:** Node (any supported LTS — `package.json` has no `engines` pin; Node 20/22 both work)
   - **Build command:** `npm install`
   - **Start command:** `npm start`  *(package.json already has `"start": "node src/server.js"`)*
   - **Health Check Path:** `/api/v1/health`  *(Render → Settings → Build & Deploy)*
3. **Environment variables** (Render → Environment):

   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | *(leave unset — Render injects it; the app reads `process.env.PORT` and binds `0.0.0.0`)* |
   | `MONGODB_URI` | Atlas connection string from §3 |
   | `JWT_SECRET` | Strong random secret, min 32 chars (generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
   | `JWT_EXPIRES_IN` | `8h` (or your preference) |
   | `CLIENT_URL` | `https://<your-frontend>.vercel.app` — the exact Vercel URL |
   | `CLIENT_URLS` | *(optional)* comma-separated extras, e.g. `https://<frontend>.vercel.app,https://<project>.vercel.app` |
   | `COOKIE_SAMESITE` | `none` — required for the free demo because `*.vercel.app` → `*.onrender.com` is cross-site. Cookies are automatically `Secure` in production. |
   | `TRUST_PROXY` | `1` (already the production default) |

4. Deploy. Render gives you `https://<service>.onrender.com`.
5. Verify:

   ```bash
   curl https://<service>.onrender.com/api/v1/health
   # → {"success":true,"data":{"status":"ok","database":"connected",...}}
   ```

   Note: free Render services sleep after ~15 min idle — the first request may take ~50s. For a live restaurant taking orders, consider a paid always-on instance. For a demo/portfolio this is acceptable.

6. **Graceful shutdown** is already implemented (`SIGTERM`/`SIGINT` handlers in `src/server.js`).

---

## 6. Frontend Deployment (Vercel)

1. In Vercel: **Add New → Project → import the GitHub repo**.
2. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `.` (project root — the frontend lives at the repo root)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - `vercel.json` already contains the SPA rewrite so `/menu`, `/checkout`, `/admin/login` etc. don't 404 on refresh.
3. **Environment variables** (Vercel → Settings → Environment Variables):

   | Variable | Value |
   |---|---|
   | `VITE_API_BASE_URL` | `https://<your-backend>.onrender.com/api/v1` |

   Do **not** use `/api/v1` in production — the Vite proxy only exists in dev.
   `VITE_*` variables are baked into the build, so **redeploy after setting it**
   (Deployments → ⋯ → Redeploy).

   *Optional hardening — same-origin proxy:* instead of the absolute URL, keep
   `VITE_API_BASE_URL=/api/v1` and add an API rewrite to `vercel.json` **after**
   you know the Render URL:

   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://<backend>.onrender.com/api/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

   With the proxy you can switch `COOKIE_SAMESITE` back to `lax`. The cross-site
   setup above works without any file changes, so it's the recommended demo path.

4. Deploy. You get `https://<project>.vercel.app`.

---

## 7. Production Environment Summary

| Concern | Setting |
|---|---|
| Frontend | Static build on Vercel, HTTPS automatic |
| Backend | Render web service, `npm start`, dynamic `PORT` |
| Database | MongoDB Atlas, dedicated `pizza_point` DB |
| Auth | JWT in HttpOnly `admin_token` cookie, `Secure` + `SameSite=Lax` in production |
| CORS | Only `CLIENT_URL`/`CLIENT_URLS` origins allowed |
| Secrets | Backend env vars on Render; `VITE_API_BASE_URL` is public-safe on Vercel |

The server **refuses to start in production** with a weak/missing `JWT_SECRET`.

---

## 8. Authentication Across Domains

The admin JWT lives in an HttpOnly `admin_token` cookie — it is never in
localStorage and never exposed to JavaScript. Three supported setups:

**Setup A — cross-site (recommended for the free demo, zero file changes):**
- Frontend `https://<project>.vercel.app`, backend `https://<service>.onrender.com`.
- Render env: `COOKIE_SAMESITE=none` (cookie is `Secure` automatically in production — required by browsers for `SameSite=None`).
- Render env: `CLIENT_URL`/`CLIENT_URLS` must include the exact Vercel origin.
- Vercel env: `VITE_API_BASE_URL=https://<service>.onrender.com/api/v1`.
- `apiClient` already sends `credentials: 'include'` and the backend CORS already allows credentials — no code changes needed.

**Setup B — same-origin proxy (most robust, optional):**
- Keep `VITE_API_BASE_URL=/api/v1` and add the `/api/(.*)` rewrite shown in §6.
- Set `COOKIE_SAMESITE=lax` on Render. Cookies never leave your domain.

**Setup C — custom subdomains (`pizzapoint.pk` + `api.pizzapoint.pk`):**
- Same as Setup A but `CLIENT_URL=https://pizzapoint.pk` and
  `VITE_API_BASE_URL=https://api.pizzapoint.pk/api/v1`; `COOKIE_SAMESITE=lax`
  also works here because both hosts share the same site (eTLD+1).

---

## 9. Custom Domain & HTTPS

Both Vercel and Render provide free automatic HTTPS (TLS). To use `pizzapoint.pk`:

1. Buy the domain (owner approval required — not purchased by this guide).
2. **Vercel:** Project → Settings → Domains → add `pizzapoint.pk` and `www.pizzapoint.pk`; Vercel shows the DNS records to set at your registrar.
3. **Render:** Service → Settings → Custom Domain → add `api.pizzapoint.pk`; set a CNAME at your registrar to the value Render provides.
4. HTTPS certificates are issued automatically once DNS propagates (minutes to hours).
5. Update env vars: backend `CLIENT_URL=https://pizzapoint.pk`, frontend `VITE_API_BASE_URL` per §8.

---

## 10. Post-Deploy Verification Checklist

- [ ] `GET https://<backend>/api/v1/health` returns `database: "connected"`
- [ ] Homepage, `/menu`, `/deals`, `/about`, `/contact` load
- [ ] Menu shows seeded products; images load (they are external URLs)
- [ ] Cart persists after refresh (localStorage)
- [ ] Place a **clearly-marked test order** (delivery and takeaway) → appears in admin Live Orders
- [ ] Admin login works; dashboard stats update; status transitions work
- [ ] Edit a product price in admin → reflects on the storefront
- [ ] Admin pages return `noindex` (check page source / robots meta)
- [ ] Test on a phone (375px) — no horizontal scrolling

Keep real customer ordering disabled (`Admin → Settings → Ordering Enabled = off`) until the owner approves launch.

---

## 11. Monitoring & Backups

- **Health:** `/api/v1/health` reports API + MongoDB status — point an uptime monitor (e.g. UptimeRobot free tier) at it.
- **Logs:** Render dashboard → service Logs (morgan `combined` format in production). Never log secrets; the app does not log passwords or tokens.
- **DB backups:** MongoDB Atlas → Cluster → **Backup** (M0 includes basic snapshots; enable Cloud Backup for point-in-time recovery on paid tiers). Also run periodic `mongodump` for an extra copy.
- **Failed orders:** check Render logs for 5xx and the admin Orders page for anomalies.

---

## 12. Rollback

- **Frontend:** Vercel → Deployments → pick a previous deployment → *Promote to Production*.
- **Backend:** Render → Events/Deploys → *Rollback* to the previous deploy, or push a revert commit.
- **Database:** seeds are additive; to undo a bad seed run, restore from the `mongodump` backup taken before migration. Never run destructive scripts against production.

---

## 13. Common Errors

| Symptom | Cause | Fix |
|---|---|---|
| `Missing required environment variables` | `.env` not loaded / vars unset | Set vars in Render/Vercel dashboards |
| `JWT_SECRET is insecure for production` | Weak/default secret | Generate a 48-byte hex secret |
| CORS error in browser | Origin not in `CLIENT_URL`/`CLIENT_URLS` | Add the exact frontend origin (with `https://`) |
| Admin login works locally but not deployed | Cookie `Secure`/`SameSite` or cross-site issue | Use same-origin proxy (§8B) or verify `COOKIE_SAMESITE` |
| Orders rejected: "delivery unavailable" | `deliveryEnabled` off in settings | Admin → Settings |
| 404 on refresh of `/menu` etc. | SPA rewrite missing | Ensure `vercel.json` rewrites are deployed |
| Slow first request on Render free tier | Cold start after sleep | Expected; upgrade plan for always-on |
| `EAI_AGAIN` / DB timeout | Atlas IP access not configured | Add `0.0.0.0/0` in Atlas Network Access |

---

## 14. What Was Verified Locally

- `backend npm test` — 34/34 tests pass (auth, validation, pricing, orders, status transitions)
- `npm run lint` — passes (warnings only)
- `npm run build` — production build succeeds
- Endpoints verified: `/api/v1/health`, `/settings/public`, `/products`, `/deals`, `/categories`, `/cart/validate`, `/orders`

Actual production deployment has **not** been performed — it requires your hosting accounts and approval.
