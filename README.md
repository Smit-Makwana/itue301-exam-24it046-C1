# SwiftParcel Courier Booking & Tracking System (`itue301-exam-24it046-C`)

A full-stack courier booking and tracking platform built with **React (Vite)**, **Express.js**, **MongoDB + Mongoose**, **JWT**, **bcrypt**, **node-cache**, and **Node.js EventEmitter**.

---

## Project Structure

```
itue301-exam-24it046-C/
├── backend/          # Express.js REST API, Mongoose models, middleware, cache & events
├── frontend/         # React (Vite) SPA with React Router & lazy-loaded AgentPanel
├── .env.example      # Root environment variable template
└── README.md
```

---

## User Roles

| Role | Schema Value | Access & Responsibilities |
| --- | --- | --- |
| **Customer** | `customer` (default) | Register/login, book parcels (`POST /api/v1/parcels`), view own parcels (`GET /api/v1/parcels/my`), and cancel own `booked` parcels (`PATCH /api/v1/parcels/:id/cancel`). |
| **Delivery Agent** | `agent` | Access the lazy-loaded `/agent` panel, toggle hub operational status (`PATCH /api/v1/hubs/:id`), and advance parcel status (`PATCH /api/v1/parcels/:id/status`). |
| **Admin** | `admin` | Supported in the `Customer` schema role enum (`customer \| agent \| admin`) for administrative privileges. |

---

## MongoDB Setup

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or provide a MongoDB Atlas connection string).
2. Create `backend/.env` from `backend/.env.example` (or `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_strong_secret_key
   ```
3. Seed initial hubs (including at least one non-operational hub) using:
   ```bash
   cd backend
   npm run seed
   ```
   *(To test the `agent` role, update a registered user's `role` field to `'agent'` directly in MongoDB Compass or `mongosh`.)*

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API server starts on `http://localhost:5000` (health check: `GET /api/v1/health`).

### Frontend
1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. To build for production:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Comparison

`AgentPanel` is loaded via `React.lazy(() => import('./pages/AgentPanel'))` inside `<Suspense>`.

| Build Mode | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk | Notes |
| --- | --- | --- | --- |
| Before lazy loading (eager import) | 176.16 kB (gzip: 57.04 kB) | None (bundled in main) | 43 modules transformed |
| After lazy loading (`React.lazy` + `Suspense`) | 176.83 kB (gzip: 57.43 kB) | `AgentPanel-CUgAAKVM.js` — 0.48 kB (gzip: 0.31 kB) | 44 modules transformed; `AgentPanel` chunk downloads only when `/agent` is opened |

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel API reaches **Richardson Maturity Model Level 2**: it models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`), uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) for operations, and returns semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia links (Level 3).

---

## Task 5: Caching Response-Time Evidence & Scaling Analysis

### `GET /api/v1/hubs` Cache Timing (Postman)

> *Note: Replace the sample placeholders below with your live Postman measurements from your machine.*

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _record in Postman_ | _record in Postman_ |
| 2 | _record in Postman_ | _record in Postman_ |
| 3 | _record in Postman_ | _record in Postman_ |
| **Average** | **_avg MISS ms_** | **_avg HIT ms_** |

`X-Cache: HIT` responses are significantly faster because `node-cache` serves the serialized hub list directly from process RAM instead of executing a MongoDB query and network round-trip.

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 backend instances with in-memory `node-cache` breaks cache consistency because each instance maintains its own isolated RAM cache—invalidating `'hubs:all'` on one instance leaves stale data on the other two—and an in-process `EventEmitter` only executes listeners inside the single process that received the request, losing background jobs if that instance restarts. To keep the API tier **stateless** across horizontal replicas, replace `node-cache` with a shared distributed cache such as **Redis**, and replace the in-process `EventEmitter` with a durable external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** so any worker can process events reliably.
