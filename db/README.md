# SamrajAim 2k27 — MySQL Database & API Setup

This directory contains the MySQL 8.0+ schema (`db/schema.sql`) and the Express + `mysql2` API server (`server/`).

## 1. Initialize the MySQL Database

Start your local MySQL server (port `3306`), then run:

```bash
mysql -u root -p < db/schema.sql
```

This creates the `samrajaim2k27` database with:
- `events` (seeded with all 6 official bouts & fees)
- `registrations` (Pass ID, lead & college details, normalized phone/email, check-in status)
- `registration_fighters` (1-to-many fighter names/phones per pass)
- `registration_events` (many-to-many pass ↔ bouts with `UNIQUE` constraints blocking duplicate phone/email per bout)
- `payments` (gateway, transaction/UTR ID, amount, status)

## 2. Configure & Start the Backend API

```bash
cd server
cp .env.example .env
# Edit .env with your MySQL password
npm install
npm run dev
```

Verify the database connection:
- `GET http://localhost:4000/api/health`

## 3. Joining with the Frontend (Next Step)

When you are ready to switch from `localStorage` to MySQL, update `src/utils/registrationStore.js` to call the `http://localhost:4000/api/*` endpoints.
