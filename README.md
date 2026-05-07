# 👑 OrderKing — Food Delivery Platform

OrderKing is a simplified, premium food delivery platform built for the **Applicant Task (2026)**. It features a modern tech stack, clean architecture, and a highly responsive user interface.

---

## 🚀 Tech Stack

### Frontend
- **Framework:** Nuxt 4 / Vue 3 (Composition API + `<script setup>`)
- **Styling:** Vanilla Tailwind CSS (No component libraries)
- **State Management:** Reactive Composables (`useCart`, `useToast`)
- **Auth:** Supabase Auth Integration

### Backend
- **Framework:** NestJS (Modular Architecture)
- **ORM:** Prisma
- **Database:** PostgreSQL (Supabase Free Tier)
- **Auth:** Supabase Auth JWT Validation (NestJS Guards)
- **API Documentation:** Swagger / OpenAPI

### Infrastructure
- **CI/CD:** GitHub Actions (Lint + Build)
- **Containerization:** Docker & Docker Compose

---

## ✨ Features

### Required
- [x] **Modular Backend:** Clean separation of concerns with dedicated modules for Orders, Restaurants, and Menu Items.
- [x] **Prisma Models:** Fully typed models for `Restaurant`, `MenuItem`, `Order`, and `OrderItem`.
- [x] **JWT Auth:** Protected routes using Supabase JWT validation.
- [x] **3+ Pages:** Home (Restaurant List), Menu Details, Checkout, Order Confirmation, Order History, and Auth.
- [x] **Cart Composable:** Centralized state management for shopping cart with persistence.
- [x] **Responsive Design:** Fluid layouts for Desktop and Mobile.

### Bonus Points
- [x] **Order Tracking:** Real-time polling for order status updates.
- [x] **Category Filtering:** Browse menus by categories.
- [x] **Optimistic UI:** Instant feedback when adding/removing items.
- [x] **Dockerized:** Full-stack local setup via Docker Compose.
- [x] **Unit Testing:** Comprehensive tests for the Orders service.

---

## 🛠️ Local Setup

### 1. Prerequisites
- Node.js (v20+)
- NPM
- A Supabase Project (Database + Auth)

### 2. Environment Variables

#### Backend (`/backend/.env`)
```env
DATABASE_URL="your_postgresql_url"
SUPABASE_URL="your_supabase_url"
SUPABASE_ANON_KEY="your_anon_key"
SUPABASE_JWT_SECRET="your_jwt_secret"
PORT=3000
```

#### Frontend (`/frontend/.env`)
```env
NUXT_PUBLIC_API_BASE=http://localhost:3000/api
NUXT_PUBLIC_SUPABASE_URL="your_supabase_url"
NUXT_PUBLIC_SUPABASE_KEY="your_anon_key"
```

### 3. Running Locally

#### Method A: Manual (Recommended for Dev)
1. **Backend:**
   ```bash
   cd backend
   npm install
   npx prisma generate
   npm run db:seed    # Seed realistic data
   npm run start:dev  # Runs on port 3000
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev        # Runs on port 3001
   ```

#### Method B: Docker Compose
```bash
docker-compose up --build
```

---

## 🧪 Testing
```bash
cd backend
npm run test
```

---

## 📦 Project Structure

```text
├── backend/
│   ├── prisma/             # Schema & Seed scripts
│   ├── src/
│   │   ├── auth/           # Supabase Auth Guards & Decorators
│   │   ├── orders/         # Order logic & Tests
│   │   ├── restaurants/    # Restaurant management
│   │   └── menu-items/     # Menu management
│   └── Dockerfile
├── frontend/
│   ├── app/                # Nuxt 4 Source
│   │   ├── components/     # UI Components (Tailwind)
│   │   ├── composables/    # Business Logic (Cart, API, Toast)
│   │   ├── pages/          # App Views
│   │   └── assets/         # Global Styles
│   └── Dockerfile
└── .github/workflows/      # CI/CD Pipelines
```

---

## 📋 Evaluation Criteria Check
- **Backend Quality:** Modular NestJS, strict TypeScript, Prisma ORM.
- **Frontend Quality:** Nuxt 4 architecture, composables, custom Tailwind UI.
- **Functionality:** End-to-end flow from browsing to order status.
- **UI/UX Design:** High-end dark mode aesthetics, smooth animations.
- **GitHub CI/CD:** Fully functional Action pipeline for both stacks.

© 2026 OrderKing GmbH · Candidate Submission
