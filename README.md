
# TruckFlow — Complete Full-Stack Truck Booking & Fleet Management Platform

> **"Making Goods Transportation as Simple as Booking a Ride."**

TruckFlow is a portfolio/demo full-stack logistics and digital truck dispatch application connecting **Cargo Shippers (Customers)**, **Truck Owners / Commercial Drivers**, and **Operations Administrators**.

---

## 🏗️ Architecture & Technology Stack

### Frontend
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS (custom modern dark/sapphire/emerald logistics theme)
- **Routing**: React Router 6 (nested role-based dashboard layouts & route guards)
- **State & Data Fetching**: TanStack Query (React Query) + Axios with JWT access-token handling
- **Telemetry & Charts**: Interactive SVG Vector Route Visualizer + Recharts
- **Icons & Animation**: Lucide React + Framer Motion

### Backend
- **Runtime**: Node.js + Express.js + TypeScript
- **Database & ORM**: PostgreSQL-ready architecture using Prisma ORM (relational models, constraints, and indexes)
- **Authentication**: JWT authentication with short-lived access tokens (15m) and refresh tokens (7d), bcrypt password hashing, and role-based access control (RBAC). Refresh tokens are stateless in this demo and are not individually revocable.
- **Validation**: Zod schema validators
- **Payment Gateway**: Mock payment service simulating Razorpay / Stripe checkout sessions, webhooks, and verification
- **Auditing**: Immutable audit trail logging all privileged administrative interventions

---

## ⚡ Quick Evaluation & Pre-Seeded Accounts

To test all user journeys immediately, the login screen includes a **1-Click Demo Login Bar**:

| Persona | Email | Password | Access Level | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@truckflow.com` | `Admin@123` | `ADMIN` | Full control: driver verification queue, global bookings, fleet oversight, and audit logs |
| **Verified Driver** | `rajesh.kumar@truckflow.com` | `Driver@123` | `DRIVER` | 4.9★ partner with registered Tata Ace & Bolero Pickup. Active dispatch & trip console |
| **Verified Driver 2** | `amit.singh@truckflow.com` | `Driver@123` | `DRIVER` | 4.8★ partner with Eicher Pro Light Truck & BharatBenz Medium Truck |
| **Pending Driver** | `vikram.sharma@truckflow.com` | `Driver@123` | `DRIVER` | New applicant awaiting administrative license verification |
| **Shipper / Customer** | `john.customer@example.com` | `Customer@123` | `CUSTOMER` | Apex Global Logistics: create bookings, simulate payments, track live GPS |
| **Shipper 2** | `priya.logistics@example.com` | `Customer@123` | `CUSTOMER` | Evergreen Agro Exports: active consignments & invoices |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **NPM**: v9+

### 2. Local Demo Execution

> **Demo only:** the seed script deletes existing records in the configured database before inserting sample data. Run it only against a disposable local development database. Demo credentials are public test credentials and must never be reused in production.

Payments are simulated only. There is no payment-provider integration; payment verification is disabled and payment records remain pending. Booking tracking and trip-location endpoints require authentication.


Both backend and frontend can be launched concurrently from the root directory:

```bash
# 1. Install root dependencies
npm install

# 2. Setup and seed the database
npm run seed

# 3. Start development servers (Server: 5000, Client: 5173)
npm run dev
```

The application will be accessible locally at:
- **Web App**: `http://localhost:5173`
- **REST API & Docs**: `http://localhost:5000/api/docs`
- **API Health**: `http://localhost:5000/health`

---

## 🗄️ Database Strategy: SQLite (Dev) & PostgreSQL (Prod)

TruckFlow is designed with **dual-database flexibility**:

- **Active Development (Zero Dependencies)**: Uses Prisma with SQLite (`server/dev.db`). This allows instant cloning and execution on any machine without requiring Docker or a local PostgreSQL daemon.
- **Production PostgreSQL Deployment**: A production schema is pre-configured at `server/prisma/schema.postgresql.prisma`.

### Switching to PostgreSQL
To point TruckFlow to a local PostgreSQL instance, Supabase, Neon, or AWS RDS:
1. Update `DATABASE_URL` in `server/.env`:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/truckflow?schema=public"
   ```
2. Replace `server/prisma/schema.prisma` with `server/prisma/schema.postgresql.prisma`.
3. Run `npm run db:push && npm run db:seed` in `server/`.

---

## 📦 Core Data Models (Prisma)

1. **`User`**: Core identity with email, phone, role (`CUSTOMER`, `DRIVER`, `ADMIN`), password hash, and active status.
2. **`CustomerProfile`**: Shipper enterprise metadata (business name, warehouse address, city, state, pincode).
3. **`DriverProfile`**: Commercial driver compliance (license number, license expiry, experience, rating, total trips, availability status, verification status).
4. **`Vehicle`**: Commercial equipment (registration number, type: Mini Truck, Pickup, Light Truck, Medium Truck, Heavy Truck, Container Truck, capacity, fuel type, fitness & insurance validity).
5. **`Cargo`**: Shipment specifications (cargo type, payload weight in tons, fragile / handling requirements).
6. **`Booking`**: Consignment contract with generated tracking number (`TF-2026-XXXXXX`), coordinates, pickup date/time, road distance, tariff calculation, and status.
7. **`Trip`**: Real-time telemetry tracking record with current GPS coordinates, distance covered, milestones, and estimated arrival.
8. **`Payment`**: Financial settlement record with transaction ID, payment method (UPI, Card, NetBanking, COD), and status.
9. **`Notification`**: Real-time user alert dispatch.
10. **`AuditLog`**: Immutable security log for administrative actions.

---

## 🌐 Complete REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register`: Onboard new Customer or Driver
- `POST /api/auth/login`: Issue JWT Access Token (15m) and Refresh Token (7d)
- `POST /api/auth/refresh`: Validate a refresh token and issue a new access token (refresh-token rotation/revocation is not implemented)
- `POST /api/auth/logout`: Client-side logout response only; server-side token revocation is not implemented
- `GET  /api/auth/me`: Fetch authenticated user profile
- `PUT  /api/auth/profile`: Update contact and business details
- `PUT  /api/auth/change-password`: Update password

### Customer & Bookings (`/api/customers`, `/api/bookings`)
- `GET  /api/customers/dashboard`: Metrics summary (active consignments, spend, completed loads)
- `GET  /api/trucks/available`: Filter available verified trucks by capacity and type
- `POST /api/trucks/estimate`: Instant freight tariff breakdown
- `POST /api/bookings`: Create booking, schedule pickup, and initiate tracking
- `GET  /api/bookings/my`: List customer consignments
- `GET  /api/bookings/:id`: Booking details with telemetry, carrier, and invoice
- `PUT  /api/bookings/:id/cancel`: Cancel eligible booking
- `GET  /api/bookings/track/:bookingNumber`: Authenticated booking-participant tracking

### Driver Portal (`/api/driver`)
- `GET    /api/driver/dashboard`: Driver KPIs, duty status, and active load
- `GET    /api/driver/requests`: Pending dispatch requests in service area
- `POST   /api/driver/bookings/:id/accept`: Claim load and attach vehicle
- `POST   /api/driver/bookings/:id/reject`: Decline booking request
- `GET    /api/driver/trips`: List driver trip history
- `POST   /api/driver/trips/:id/start`: Mark in transit
- `POST   /api/driver/trips/:id/complete`: Complete delivery & credit payout
- `PUT    /api/driver/location`: Live GPS ping telemetry
- `PUT    /api/driver/availability`: Toggle AVAILABLE / OFFLINE
- `GET/POST/PUT/DELETE /api/driver/vehicles`: Driver fleet management
- `GET    /api/driver/earnings`: Payout logs and weekly settlement charts

### Administration (`/api/admin`)
- `GET /api/admin/dashboard`: Platform KPIs, revenue chart, fleet utilization
- `GET /api/admin/drivers/pending`: Applications awaiting verification
- `PUT /api/admin/drivers/:id/verify`: Approve or reject partner with audit log
- `GET /api/admin/fleet`: Global fleet oversight
- `PUT /api/admin/fleet/:id/status`: Update truck status (AVAILABLE, MAINTENANCE, etc.)
- `GET /api/admin/bookings`: Global dispatches master table
- `PUT /api/admin/bookings/:id/status`: Administrative status override
- `GET /api/admin/users`: User directory
- `PUT /api/admin/users/:id/status`: Suspend or activate account
- `GET /api/admin/audit-logs`: Immutable administrative audit trail

### Payments & Tracking (`/api/payments`, `/api/trips`)
- `GET  /api/payments/my`: Customer payment history & receipts
- `POST /api/payments/checkout`: Mock payment session creation
- `POST /api/payments/verify`: Disabled until a real provider integration and server-side signature verification are implemented
- `GET  /api/trips/:id/location`: Authenticated booking-participant telemetry endpoint
- `POST /api/trips/:id/simulate-step`: Interactive GPS waypoint simulator (0-100%)

---

## 💻 Project Structure

```text
TRUCKFLOW/
├── client/                     # React + Vite + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Layout, Map, Booking, Payment, Common
│   │   ├── contexts/           # AuthContext, NotificationContext
│   │   ├── pages/              # Public, Auth, Customer, Driver, Admin
│   │   ├── services/           # Axios API client with token refresh
│   │   ├── types/              # Comprehensive TypeScript interfaces
│   │   ├── App.tsx             # Route definitions & guards
│   │   └── index.css           # Logistics styling tokens
│   └── vite.config.ts
│
├── server/                     # Node.js + Express + TypeScript
│   ├── prisma/
│   │   ├── schema.prisma       # Active schema with relations & indexes
│   │   ├── schema.postgresql.prisma # PostgreSQL production schema
│   │   └── seed.ts             # Comprehensive realistic seed data
│   ├── src/
│   │   ├── controllers/        # REST endpoint controllers
│   │   ├── middleware/         # Auth, RBAC, Error, Audit logging
│   │   ├── routes/             # Modular Express routers
│   │   ├── utils/              # Fare engine, booking numbers, JWT
│   │   └── server.ts           # Express bootstrapper
│   └── tsconfig.json
│
├── package.json                # Root concurrent scripts
└── README.md
```

TruckFlow is an educational portfolio project. It is not production-ready and must not be used to process real payments or sensitive live shipment data.

# Truck-booking-dashboard
Truck and heavy vehicle booking platform dashboard

