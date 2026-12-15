# Pizza Point Backend API

Express.js + MongoDB backend for the Pizza Point online ordering system.

## Tech Stack

- **Node.js** + **Express.js** — REST API
- **MongoDB** + **Mongoose** — Database
- **JWT** — Admin authentication (HttpOnly cookies)
- **bcryptjs** — Password hashing
- **express-validator** — Request validation
- **helmet**, **cors**, **express-rate-limit** — Security
- **vitest** + **supertest** + **mongodb-memory-server** — Testing

## Project Structure

```
backend/
├── src/
│   ├── config/          # env.js, database.js
│   ├── controllers/     # Route handlers
│   ├── models/          # Mongoose schemas (Admin, Category, Product, Deal, Order, ShopSettings)
│   ├── routes/          # publicRoutes.js, adminRoutes.js
│   ├── middleware/      # auth, errorHandler, rateLimit, validate
│   ├── services/        # pricingService, orderService
│   ├── validators/      # express-validator chains
│   ├── utils/           # errors, response, phone, orderId
│   ├── seeds/           # seed.js, initAdmin.js, seedData.js
│   ├── app.js           # Express app
│   └── server.js        # Entry point
├── tests/               # vitest + supertest tests
├── .env                 # Environment variables (not committed)
├── .env.example         # Template
└── package.json
```

## Prerequisites

- **Node.js** >= 18
- **MongoDB** — local install OR MongoDB Atlas

### MongoDB Setup

**Option A: Local MongoDB**
1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Start the service (Windows: `net start MongoDB` or via Services app)
3. Default URI: `mongodb://127.0.0.1:27017/pizza_point`

**Option B: MongoDB Atlas (cloud)**
1. Create free cluster at https://www.mongodb.com/atlas
2. Create database user
3. Get connection string: `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/pizza_point`
4. Add to `.env` as `MONGODB_URI`

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/pizza_point` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | — |
| `JWT_EXPIRES_IN` | Token expiry | `8h` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |

## Database Seeding

```bash
npm run seed
```

Seeds categories, products, deals, and shop settings from `src/seeds/seedData.js`.
Idempotent — safe to run multiple times.

## Admin Initialization

```bash
# Interactive (uses defaults if env vars not set)
npm run seed:admin

# Or with custom values:
ADMIN_NAME="Shop Admin" ADMIN_EMAIL="admin@pizzapoint.com" ADMIN_PASSWORD="securepass123" npm run seed:admin
```

## Running

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`
API base: `http://localhost:5000/api/v1`

## API Endpoints

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check + DB status |
| GET | `/api/v1/categories` | List active categories |
| GET | `/api/v1/categories/:slug` | Single category |
| GET | `/api/v1/products` | List products (filter, search, sort, paginate) |
| GET | `/api/v1/products/:slug` | Single product by slug |
| GET | `/api/v1/products/id/:id` | Single product by legacy ID |
| GET | `/api/v1/deals` | List active deals |
| GET | `/api/v1/deals/:slug` | Single deal by slug |
| GET | `/api/v1/deals/id/:id` | Single deal by legacy ID |
| GET | `/api/v1/settings/public` | Public shop settings |
| POST | `/api/v1/cart/validate` | Validate cart items against DB |
| POST | `/api/v1/orders` | Create order (guest checkout) |

### Admin (requires JWT auth cookie)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/auth/login` | Admin login |
| GET | `/api/v1/admin/auth/me` | Current admin profile |
| POST | `/api/v1/admin/auth/logout` | Logout |
| GET | `/api/v1/admin/categories` | List all categories |
| POST | `/api/v1/admin/categories` | Create category |
| PATCH | `/api/v1/admin/categories/:id` | Update category |
| DELETE | `/api/v1/admin/categories/:id` | Delete/deactivate category |
| GET | `/api/v1/admin/products` | List all products |
| POST | `/api/v1/admin/products` | Create product |
| PATCH | `/api/v1/admin/products/:id` | Update product |
| DELETE | `/api/v1/admin/products/:id` | Delete/deactivate product |
| GET | `/api/v1/admin/deals` | List all deals |
| POST | `/api/v1/admin/deals` | Create deal |
| PATCH | `/api/v1/admin/deals/:id` | Update deal |
| DELETE | `/api/v1/admin/deals/:id` | Delete/deactivate deal |
| GET | `/api/v1/admin/orders` | List orders (filter by status/type) |
| GET | `/api/v1/admin/orders/:id` | Single order |
| PATCH | `/api/v1/admin/orders/:id/status` | Update order status |
| GET | `/api/v1/admin/settings` | Full shop settings |
| PATCH | `/api/v1/admin/settings` | Update shop settings |
| GET | `/api/v1/admin/dashboard/summary` | Dashboard stats |

## Order Creation Example

```bash
curl -X POST http://localhost:5000/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "delivery",
    "customer": { "name": "Ali Khan", "phone": "03001234567" },
    "address": { "city": "Lahore", "area": "DHA Phase 5", "houseNumber": "123" },
    "paymentMethod": "cash_on_delivery",
    "items": [
      { "type": "product", "productId": 1, "quantity": 2, "size": "medium", "crust": "classic", "addOns": ["extra-cheese"] },
      { "type": "deal", "dealId": 1, "quantity": 1 }
    ],
    "idempotencyKey": "unique-request-id-123"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "orderId": "PP-20261213-A7F29C",
    "status": "Pending",
    "pricing": { "subtotal": 2799, "discount": 700, "deliveryCharges": 150, "total": 2249 },
    "items": [...]
  }
}
```

## Order Status Workflow

- **Delivery**: Pending → Confirmed → Preparing → Out for Delivery → Completed
- **Takeaway**: Pending → Confirmed → Preparing → Ready for Pickup → Completed
- **Any**: → Cancelled (from Pending/Confirmed/Preparing/Ready/Out for Delivery)

## Testing

```bash
npm test
```

Tests use `mongodb-memory-server` (in-memory MongoDB) — no external DB needed.

## Security Features

- Helmet security headers
- CORS restricted to `CLIENT_URL`
- Rate limiting (general, order creation, admin login)
- Request body size limits (1mb)
- JWT in HttpOnly cookies (not localStorage)
- Password hashing with bcryptjs (12 rounds)
- express-validator input validation
- MongoDB query injection prevention (Mongoose)
- No password hashes in API responses
- No stack traces in production errors
- Idempotency keys prevent duplicate orders
- Server-side price calculation (never trusts frontend prices)

## Manual Configuration Required

The following require real restaurant information:

- **Shop settings** — contact phone, email, address, opening hours, delivery areas
- **Delivery charges** — currently Rs. 150 (sample value)
- **Minimum order amount** — currently 0 (no minimum)
- **Product images** — currently using Unsplash placeholders
- **Deal contents** — currently sample combo descriptions

Update via admin API (`PATCH /api/v1/admin/settings`) or directly in MongoDB.

## Troubleshooting

**MongoDB connection failed**
- Ensure MongoDB is running: `mongod` or check Windows Services
- Verify `MONGODB_URI` in `.env`
- For Atlas, ensure IP is whitelisted (0.0.0.0/0 for dev)

**Port 5000 already in use**
- Change `PORT` in `.env`
- Or kill the process using port 5000

**JWT errors**
- Ensure `JWT_SECRET` is set and consistent
- In production, use a strong random secret (min 32 chars)

**CORS errors**
- Ensure `CLIENT_URL` matches your frontend origin exactly
- Frontend must be running on `http://localhost:5173`
