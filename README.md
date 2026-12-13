# TruckFlow

TruckFlow is an educational full-stack logistics booking dashboard prototype. It demonstrates role-based customer, driver, and administrator workflows.

> **Status:** Portfolio/demo project. It is not a production logistics service.

## Technology

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Data layer:** Prisma ORM with SQLite for local development
- **Authentication:** JWT and bcrypt password hashing
- **Validation:** Zod

## Features represented

- Customer registration, login, and booking workflows
- Driver dashboard, vehicle management, and trip workflow
- Administrator dashboard and driver verification interface
- Fare estimation and shipment status views
- Simulated trip progress and mock payment screens

These are prototype workflows. The map progress is simulated, not live GPS. Payments are not processed by a payment provider; payment records are demo data. Driver verification is a demonstration workflow, not a real compliance check.

## Local setup

Requirements: Node.js 22 or later and npm.

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   cd ..
   ```

3. Create `server/.env` using `server/.env.example` as a template. Set unique, locally generated values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Do not commit `.env`.
4. Generate the Prisma client and create the local SQLite database:

   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   cd ..
   ```

5. Optional: populate a disposable local database with synthetic demo records:

   ```bash
   npm run seed
   ```

   **Warning:** The seed script clears existing records in the configured database before inserting demo data. Use only a disposable local database. Never point it at production or valuable data.
6. Start the development servers:

   ```bash
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Environment variables

See `server/.env.example`. Keep real credentials, database URLs, and signing keys in your untracked local `.env` file or deployment secret manager. Never use example values as production secrets.

## Security and demo limitations

- Demo accounts and seeded records are for local evaluation only. Change or remove demo credentials before using a shared deployment.
- JWT refresh tokens are stateless in this prototype and are not individually revocable.
- Logout is client-side; it does not revoke an already-issued token.
- Payment processing and provider-side signature verification are not implemented.
- Trip progress is simulated; no live GPS integration is provided.
- The CI workflow verifies TypeScript/application builds. It is not a full security audit or end-to-end test suite.

## Project structure

```text
client/       React + Vite frontend
server/       Express API and Prisma data layer
.github/      GitHub Actions CI workflow
README.md
```

## License

No open-source license is currently included. Unless a license is added by the copyright holder, the code is provided without an express license to reuse, modify, or redistribute it.

---

This repository is a learning and portfolio prototype. Do not use it to handle real customer information, live shipment tracking, identity documents, or payments.
