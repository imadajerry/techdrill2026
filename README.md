# TechDrill 2026

A full-stack footwear shop: a React storefront for shoppers, an admin area for the team that runs the shop, and a Node/MySQL API behind both.

## What's inside

**For shoppers**
- Browse and filter the catalogue, product pages with sizes and stock
- Favourites, a persistent bag, checkout with cash on delivery or Razorpay
- Order history with status and tracking notes
- Sign-up with an emailed one-time code, login, and personalised recommendations
- An AI shopping assistant (Groq)

**For the shop team (admin / superadmin)**
- Dashboard with today's collection and order counts
- Product and inventory management with low-stock tracking
- Order queue: accept, reject, process, dispatch, deliver
- Customer approval and blocking
- Order and payment reports, exportable as PDF

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4 · Node, Express 5 · MySQL 8 · JWT auth with bcrypt · Resend, Razorpay, Groq.

```
frontend/   React app (Vite)          -> http://localhost:5173
backend/    Express API               -> http://localhost:8586
backend/db/ schema.sql and seed.sql   (tables and sample data)
```

## Run it locally (one step)

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
cp .env.example .env     # optional: the defaults already work
docker compose up --build
```

Open <http://localhost:5173>. The first start creates the database and fills it with 12 sample products, orders and five test accounts. Stop with `Ctrl+C`; start again with `docker compose up`.

To wipe the data and start fresh: `docker compose down -v && docker compose up`.

### Test accounts

All use the password `Test@123`.

| Role | Email |
| --- | --- |
| Customer | customer@techdrill.dev |
| Admin | admin@techdrill.dev |
| Superadmin | superadmin@techdrill.dev |
| Pending approval (can't log in) | newuser@techdrill.dev |
| Blocked (can't log in) | blocked@techdrill.dev |

### Without Docker

Needs Node 22+ and a MySQL 8 server.

```bash
cp .env.example backend/.env         # point DB_* at your MySQL
mysql -u root -p < backend/db/schema.sql
mysql -u root -p < backend/db/seed.sql
cd backend  && npm install && node index.js
cd frontend && npm install && npm run dev      # second terminal
```

> **Warning:** `schema.sql` and `backend/db/init.js` **drop every table** before recreating it. Only run them against a database you are happy to wipe, never a live one. The Docker database is safe for this.

## Configuration

Everything is in `.env` (see `.env.example`). The shop starts with the placeholder values, but these features need real keys:

| Feature | Variable(s) | Without it |
| --- | --- | --- |
| Sign-up email codes | `RESEND_API_KEY` | New accounts can't be created; use the test accounts |
| Razorpay payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Cash on delivery still works |
| Shopping assistant | `GROQ_API_KEY` | The chat replies with an error |

`JWT_SECRET` signs login tokens. Use a long random value (at least 16 characters; `openssl rand -hex 32` makes one) and never reuse the example one anywhere public.

## Checks

Pull requests run lint and a production build for the frontend, and install plus a syntax check (and tests, once present) for the backend. Locally:

```bash
cd frontend && npm run lint && npm run build
```
