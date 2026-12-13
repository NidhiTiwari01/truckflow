# TruckFlow

TruckFlow is a student portfolio prototype exploring a truck-booking and fleet-management dashboard. It demonstrates sample customer, driver, and administrator workflows using a React frontend and a Node.js API.

> **Project status:** This is an educational demo, not a live service. It has never been deployed and has had no real users. No real bookings, payments, identity checks, or live shipment tracking are provided. It is not intended for production use.

## Technology

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Data layer:** Prisma ORM with SQLite for local development
- **Authentication demo:** JWT and bcrypt password hashing
- **Validation:** Zod

## Prototype workflows

- Sample customer registration, login, and booking screens
- Driver dashboard, vehicle management, and trip workflow
- Administrator dashboard and driver-verification demonstration
- Fare estimation and shipment-status views
- Simulated trip progress and mock payment screens

All displayed workflows and records are for demonstration. Map progress is simulated, not live GPS. Payments are mock screens/data only; no payment provider is connected. Driver verification is not a real compliance check.

## Local development (optional)

The project is not hosted. If you want to inspect it locally, requirements are Node.js 22 or later and npm.

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   cd ..
   ```

3. Create `server/.env` from `server/.env.example`. Use locally generated values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Never commit a real `.env` file.
4. Generate the Prisma client and create the local SQLite database:

   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   cd ..
   ```

5. Start the API and frontend in separate terminals:

   **Terminal 1 — API**
   ```bash
   npm run dev:server
   ```

   **Terminal 2 — frontend**
   ```bash
   npm run dev:client
   ```

The API uses `http://localhost:5000` and the frontend uses `http://localhost:5173`. The root `npm run dev` command starts only the API.

## Environment and security notes

- See `server/.env.example` for required local environment-variable names.
- Keep real credentials, database URLs, and signing keys out of Git.
- JWT refresh tokens are stateless in this prototype and are not individually revocable.
- Logout is client-side and does not revoke an already-issued token.
- Payment processing and provider-side signature verification are not implemented.
- Trip progress is simulated; there is no live GPS integration.
- CI checks TypeScript/application builds. A successful build is not a full security audit or end-to-end test.

Do not use this project to handle real customer information, identity documents, shipments, or payments.

## Project structure

```text
client/       React + Vite frontend
server/       Express API and Prisma data layer
.github/      GitHub Actions workflows
README.md
```
