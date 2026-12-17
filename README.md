# VELORA Atelier

**VELORA Atelier** is a full-stack luxury minimalist fashion e-commerce platform built for **Women**, **Men**, and **Unisex** collections. It combines an editorial storefront with database-backed authentication, role-based access control (`USER` and `ADMIN`), live inventory management, and an administrative operations dashboard.

---

## Key Features

### Storefront & Shopping Experience
- **Editorial Landing Page**: Animated hero showcase, Atelier Pillars, category highlights (**Women**, **Men**, **Unisex**), seasonal campaigns, promotional offers, and newsletter signup.
- **Product Discovery**: Department pages (`/women`, `/men`, `/unisex`, `/kids`), curated collections (`/collections`), full catalogue (`/shop`), and live search (`/search`).
- **Filtering & Sorting**: Filter by department, collection, category, size, color, price range, and sale items; sort by popularity/featured, newest arrivals, and price.
- **Interactive Product Cards & Details**: Alternate-image hover previews, Quick View modal, multi-angle product galleries, color swatches, size selector, size guide modal, and real-time stock indicators.
- **Shopping Cart & Wishlist**: Persistent wishlist (`/wishlist`), slide-over shopping bag drawer, full cart view (`/cart`) with promo code support, quantity controls, and checkout (`/checkout`) leading to order confirmation (`/order-confirmation/:orderId`).
- **Light & Dark Themes**: Persistent light/dark theme toggle synced with system preferences.

### Authentication & Role-Based Access Control (RBAC)
- **Database-Backed Auth**: Registration (`/register`), Sign In (`/login`), Logout, and Password Recovery (`/forgot-password`, `/reset-password`) using `bcryptjs` password hashing and HTTP-only JWT cookies.
- **Route & API Protection**: Unauthenticated visitors are redirected to `/login` when accessing protected storefront, checkout, or dashboard routes; backend endpoints enforce `401 Unauthorized` and `403 Forbidden` responses.
- **Account Security**: Rate limiting on auth endpoints, Zod input validation, duplicate email prevention (`409`), and account suspension enforcement.

### Customer & Admin Dashboards
- **User Dashboard (`/account`)**: Profile & delivery address management, password updates, appearance preferences, and order history.
- **Admin Dashboard (`/admin`)**: Sidebar-driven operations console restricted to `ADMIN` accounts, featuring revenue/order KPIs, order value distribution charts, low-stock alerts, user management (search, role/status filters, pagination, suspend/activate, role updates, delete), product & inventory management (create, price/stock adjustments, featured toggle, archive), order fulfillment status updates, payment/refund ledger, and administrative audit logs.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router v6, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Cookie Parser, `express-rate-limit`
- **Database & ORM**: PostgreSQL (Neon / Docker), Prisma ORM
- **Auth & Security**: `jsonwebtoken` (HTTP-only cookies + Bearer support), `bcryptjs`

---

## Project Structure

```text
VELORA/
├── client/                     # React + TypeScript + Vite frontend
│   ├── public/images/          # Editorial photography assets
│   ├── src/
│   │   ├── components/         # Header, Footer, Layout, ProductCard, CartDrawer, Motion, ProtectedRoute
│   │   ├── context/            # StoreContext, ThemeContext
│   │   ├── data/               # Type definitions & initial catalog metadata
│   │   ├── lib/                # API request helper
│   │   ├── pages/              # Storefront, Auth, Account, Admin, Policies, 403/404 pages
│   │   └── styles/             # Design tokens, global styles, component styles
│   ├── index.html
│   ├── tsconfig.json
│   └── vite.config.ts
├── prisma/
│   ├── schema.prisma           # PostgreSQL models (User, Collection, Product, CartItem, WishlistItem, Order, OrderItem, Payment, AuditLog)
│   └── seed.ts                 # Idempotent database & admin seeder
├── server/                     # Express + TypeScript backend
│   ├── lib/                    # Prisma client & Express asyncHandler
│   ├── middleware/             # JWT authentication & RBAC middleware
│   ├── routes/                 # auth, catalog, store, and admin API routers
│   ├── api.test.ts             # Node.js integration & security test suite
│   ├── app.ts
│   └── index.ts
├── .env.example                # Environment variable template
├── .gitignore
├── docker-compose.yml          # Optional local PostgreSQL container
├── package.json
└── tsconfig.server.json
```

---

## Installation & Setup

### 1. Prerequisites
- Node.js 20+ and npm
- A PostgreSQL database (e.g. [Neon](https://neon.tech) or local Docker via `docker compose up -d`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your own credentials:

```bash
cp .env.example .env
```

Required variables in `.env`:

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL pooled connection string |
| `DATABASE_URL_UNPOOLED` | PostgreSQL direct connection string (for Prisma migrations/push) |
| `JWT_SECRET` | Cryptographically random secret for signing JWT sessions |
| `PORT` | Backend API port (default: `4000`) |
| `CORS_ORIGIN` | Allowed frontend origin (default: `http://localhost:5173`) |
| `SEED_ADMIN_EMAIL` | Email address for the initial administrator account |
| `SEED_ADMIN_PASSWORD` | Strong password (minimum 12 characters) for the initial administrator |

### 4. Initialize the Database & Seed Initial Admin
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Run the Application
Start both the React client (`http://localhost:5173`) and Express API (`http://localhost:4000`) concurrently:

```bash
npm run dev
```

### 6. Build & Test
```bash
npm run build         # Type-check & build client into client/dist
npm run build:server  # Compile server TypeScript into dist-server
npm run test:api      # Run API & RBAC integration tests
```

---

## Future Improvements

- **M-Pesa Daraja Integration**: Server-side STK Push payments, OAuth token management, and verified callback handling.
- **Enhanced Order Tracking**: Live third-party courier webhook integration and automated dispatch notifications.

---

## Author

**Julian Wanjiru**
