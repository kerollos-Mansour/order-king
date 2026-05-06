# OrderKing Backend API 🍔

> **NestJS REST API** for the OrderKing food delivery platform.  
> Built with NestJS · Prisma ORM · PostgreSQL · Supabase Auth · TypeScript

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS 11 |
| Language | TypeScript |
| ORM | Prisma 7 |
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth (JWT validation) |
| Docs | Swagger / OpenAPI |
| CI/CD | GitHub Actions |

---

## Project Structure

```
backend/
├── src/
│   ├── app.module.ts              # Root module
│   ├── main.ts                    # Bootstrap (Swagger, CORS, ValidationPipe)
│   │
│   ├── prisma/                    # Global Prisma module
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   │
│   ├── auth/                      # Supabase JWT Guard
│   │   ├── auth.module.ts
│   │   ├── supabase-auth.guard.ts # CanActivate – validates Supabase JWTs
│   │   └── current-user.decorator.ts
│   │
│   ├── restaurants/               # Restaurant module
│   │   ├── dto/
│   │   ├── restaurants.controller.ts
│   │   ├── restaurants.service.ts
│   │   └── restaurants.module.ts
│   │
│   ├── menu-items/                # MenuItem module
│   │   ├── dto/
│   │   ├── menu-items.controller.ts
│   │   ├── menu-items.service.ts
│   │   └── menu-items.module.ts
│   │
│   └── orders/                    # Orders module
│       ├── dto/
│       ├── orders.controller.ts
│       ├── orders.service.ts
│       ├── orders.service.spec.ts # ✅ Unit tests
│       └── orders.module.ts
│
├── prisma/
│   ├── schema.prisma              # Database models
│   └── seed.ts                    # Realistic seed data
│
├── .env.example                   # Required environment variables
├── .github/workflows/ci.yml       # GitHub Actions CI
└── package.json
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Supabase `postgres://…`) |
| `SUPABASE_URL` | Your Supabase project URL (`https://xxx.supabase.co`) |
| `SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_JWT_SECRET` | JWT secret from Supabase → Project Settings → API |
| `PORT` | Server port (default: `3000`) |

> **Where to find Supabase values:**  
> Supabase Dashboard → Project → Settings → API

---

## How to Run Locally

### Prerequisites
- Node.js ≥ 20
- A PostgreSQL database (Supabase free tier recommended)
- Supabase project created

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your Supabase DATABASE_URL and keys
```

### 3. Run database migrations
```bash
npx prisma migrate dev --name init
```

### 4. Seed the database
```bash
npm run db:seed
# Creates 4 restaurants + 17 menu items
```

### 5. Start the development server
```bash
npm run start:dev
```

The API will be available at:
- **API Base URL:** `http://localhost:3000/api`
- **Swagger Docs:** `http://localhost:3000/api/docs`

---

## API Endpoints

### 🏪 Restaurants
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/restaurants` | ❌ | List all restaurants |
| `GET` | `/api/restaurants/:id` | ❌ | Get restaurant + menu |
| `POST` | `/api/restaurants` | ✅ | Create restaurant |
| `PUT` | `/api/restaurants/:id` | ✅ | Update restaurant |
| `DELETE` | `/api/restaurants/:id` | ✅ | Delete restaurant |

### 🍽️ Menu Items
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/menu-items` | ❌ | List items (filter by `?restaurantId=&category=`) |
| `GET` | `/api/menu-items/:id` | ❌ | Get single item |
| `POST` | `/api/menu-items` | ✅ | Create menu item |
| `PUT` | `/api/menu-items/:id` | ✅ | Update menu item |
| `DELETE` | `/api/menu-items/:id` | ✅ | Delete menu item |

### 🧾 Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/orders` | ✅ | Place a new order |
| `GET` | `/api/orders` | ✅ | List my orders |
| `GET` | `/api/orders/:id/status` | ✅ | Get order tracking status |
| `PATCH` | `/api/orders/:id/status` | ✅ | Update order status (admin) |

### Authentication
Pass your Supabase JWT in the `Authorization` header:
```
Authorization: Bearer <supabase-jwt-token>
```

---

## Payment Simulation

Since no real payment gateway is required, the mock logic is:

| Method | Result |
|---|---|
| `CASH_ON_DELIVERY` | `paymentStatus: PENDING` (paid on delivery) |
| `CREDIT_CARD` | `paymentStatus: COMPLETED` (mock instant approval) |

---

## Running Tests

```bash
# Unit tests
npm run test

# Unit tests with coverage
npm run test:cov
```

The `OrdersService` has full unit test coverage (`orders.service.spec.ts`) testing:
- Placing orders with valid/invalid data
- Payment status simulation (COD vs credit card)
- NotFoundException for non-existent orders

---

## CI/CD

GitHub Actions runs on every push/PR to `main`:

1. ✅ Install dependencies (`npm ci`)
2. ✅ Generate Prisma client (`prisma generate`)
3. ✅ ESLint (`npm run lint`)
4. ✅ Unit tests (`npm run test`)
5. ✅ TypeScript build (`npm run build`)

See `.github/workflows/ci.yml`.

---

## Database Schema

```
Restaurant
  └── MenuItem[]   (many menu items per restaurant)
  └── Order[]      (many orders placed at a restaurant)

Order
  └── OrderItem[]  (line items with priceAtPurchase snapshot)
       └── MenuItem
```

Key design decisions:
- `priceAtPurchase` is snapshotted at order time — price changes don't affect historical orders.
- `userId` stores the Supabase Auth UUID — no separate User table needed for this scope.
- Orders are scoped to a single restaurant per order.
