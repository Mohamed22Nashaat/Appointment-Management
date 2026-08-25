# Appointment Management API

A REST API implementing the **Appointment Management** epic (doctor management, doctor
availability, patient booking, and cancellation) built for the Aldaleel Information
Technology technical assessment.

**Stack:** Node.js + Express + PostgreSQL (Sequelize ORM) + JWT authentication.

---

## 1. Epic coverage

| User Story | Status | Where |
|---|---|---|
| US-001 — Admin manages doctors | ✅ | `POST/GET/PUT/DELETE /api/doctors` |
| US-002 — Doctor defines available slots | ✅ | `POST/GET/DELETE /api/doctors/:doctorId/availability` |
| US-003 — Patient books an available slot | ✅ | `POST /api/appointments` |
| US-004 — Patient cancels an appointment | ✅ | `DELETE /api/appointments/:id` |

Every TASK item in the epic (doctor CRUD, validation, pagination, search, overlap
detection, invalid-date prevention, booking, double-booking prevention, concurrency
handling, error handling, cancellation ownership/rules, status updates) is implemented —
see [§6 Design decisions & task mapping](#6-design-decisions--task-mapping) for exactly
where each one lives.

---

## 2. Project structure

```
src/
  app.js                  # Express app wiring (middleware + routes)
  server.js               # Entrypoint: connects DB, starts HTTP server
  config/config.js         # Sequelize config (dev/test/prod), from env vars
  models/                  # Sequelize models: User, Doctor, Availability, Appointment
  database/
    migrations/            # Schema migrations (run with sequelize-cli)
    seeders/                # Demo data (admin/doctor/patient + sample slots)
  services/                # All business logic (validation, transactions, rules)
  controllers/              # Thin HTTP layer calling services
  routes/                   # Express routers, wiring middleware per endpoint
  middlewares/               # authenticate, authorize, validate, errorHandler, notFound
  validators/                 # express-validator rule sets per resource
  utils/                       # ApiError, catchAsync, pagination helpers
database_backup/
  appointment_management.dump  # pg_dump custom-format backup (pg_restore -d ... file)
  appointment_management.sql   # Plain SQL backup (psql -d ... -f file)
```

---

## 3. Prerequisites

- Node.js 18+
- PostgreSQL 13+ (or use the provided Docker Compose setup, which needs nothing else)

---

## 4. Setup & running

### Option A — Docker Compose (recommended, zero local setup)

```bash
docker compose up --build
```

This starts a PostgreSQL container, runs migrations, seeds demo data, and starts the API
on `http://localhost:3000`. No `.env` file is needed for this path — the compose file
sets the required environment variables itself.

> Note: Docker was not available in the assessment sandbox this project was built in, so
> the Compose setup could not be executed end-to-end there. It follows standard, well-
> tested patterns (official `postgres:16-alpine` image, healthcheck-gated `depends_on`,
> migrate → seed → start command chain) but please let me know if you hit any issue
> running it and I'll fix it immediately.

### Option B — Run locally against your own PostgreSQL

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# edit .env with your local Postgres credentials if they differ from the defaults

# 3. Create the database (name must match DB_NAME in .env)
createdb appointment_management   # or: psql -c "CREATE DATABASE appointment_management;"

# 4. Run migrations
npm run migrate

# 5. Seed demo data (optional but recommended)
npm run seed

# 6. Start the server
npm run dev      # with nodemon, auto-restarts on change
# or
npm start
```

The API is now available at `http://localhost:3000/api`.
Health check: `GET http://localhost:3000/api/health`

### Restoring the included database backup

Instead of running migrations from scratch, you can restore the provided backup, which
already contains the schema plus the seed data:

```bash
# custom-format (recommended)
pg_restore -U postgres -d appointment_management --clean --if-exists database_backup/appointment_management.dump

# or, plain SQL
psql -U postgres -d appointment_management -f database_backup/appointment_management.sql
```

---

## 5. Seeded demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@clinic.test` | `Admin@123` |
| Doctor | `sara.ahmed@clinic.test` | `Doctor@123` |
| Patient | `john.patient@clinic.test` | `Patient@123` |

The seed also creates two open availability slots (tomorrow, 09:00–09:30 and
09:30–10:00) for `sara.ahmed@clinic.test` so booking can be tried immediately.

---

## 6. API overview

All endpoints are prefixed with `/api`. Protected endpoints require
`Authorization: Bearer <token>` (obtained from `/auth/login` or `/auth/register`).

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Self-service **patient** signup |
| POST | `/auth/login` | — | Login (any role) |
| GET | `/auth/me` | any | Current user's profile |
| POST | `/doctors` | admin | Create a doctor (provisions user + profile) |
| GET | `/doctors` | — | List doctors — paginated, `?search=` by name/specialization |
| GET | `/doctors/:id` | — | Get a single doctor |
| PUT | `/doctors/:id` | admin | Update a doctor |
| DELETE | `/doctors/:id` | admin | Delete a doctor (cascades) |
| POST | `/doctors/:doctorId/availability` | doctor (own)/admin | Create a slot |
| GET | `/doctors/:doctorId/availability` | — | List slots — paginated, `?from=&to=&includeBooked=` |
| DELETE | `/doctors/:doctorId/availability/:id` | doctor (own)/admin | Remove an unbooked slot |
| POST | `/appointments` | patient | Book a slot (`{ "availabilityId": "..." }`) |
| GET | `/appointments/me` | patient | List my appointments — paginated, `?status=` |
| DELETE | `/appointments/:id` | patient (owner) | Cancel my appointment |

All list endpoints return `{ success, data, meta: { page, limit, total, totalPages } }`.
All errors return `{ success: false, message, errors?: [...] }` with an appropriate HTTP
status code.

---

## 7. Design decisions & task mapping

- **TASK-001/002/003/006** — `models/doctor.js`, `services/doctorService.js`,
  `validators/doctorValidators.js`. All errors funnel through a single
  `middlewares/errorHandler.js`.
- **TASK-004/005** — pagination via `utils/pagination.js`; search by name OR
  specialization in `doctorService.listDoctors`.
- **TASK-007/008/009/010** — `services/availabilityService.js`. Overlap detection
  compares minute-ranges for all of a doctor's slots on the same date; past dates and
  `startTime >= endTime` are rejected before any DB write.
- **TASK-011** — `GET /doctors/:doctorId/availability` defaults to `status=available`
  only, matching what a patient actually needs to see.
- **TASK-012/013/014/015/016/017** — `services/appointmentService.bookAppointment`.
  The read-check-write sequence (load slot → check status → create appointment → flip
  slot to booked) runs inside a single Sequelize transaction with a **`SELECT ... FOR
  UPDATE` row lock** on the availability row. Under concurrent requests for the same
  slot, the second transaction blocks until the first commits, then re-reads the
  now-`booked` status and returns `409 Conflict` — this was verified manually by firing
  5 simultaneous booking requests at the same slot; exactly one succeeded. The
  `Appointment.availabilityId` column also has a DB-level `UNIQUE` constraint as a
  second line of defense. All failure paths return typed `ApiError`s with correct HTTP
  status codes (400/404/409) via `catchAsync` → `errorHandler`.
- **TASK-018/019/020/021** — `services/appointmentService.cancelAppointment`. Ownership
  is checked against `req.user.id` (403 if not the owner); a configurable cancellation
  window (`CANCELLATION_MIN_HOURS_BEFORE`, default 2 hours) is enforced; on success the
  appointment's status becomes `cancelled` (with `cancelledAt` timestamp) and the
  freed slot's status reverts to `available`, all inside one transaction.

### Assumptions made

- Only **patients** can self-register via `/auth/register`. Doctor and admin accounts
  are provisioned deliberately (by an existing admin, or the seed script) — this avoids
  a random visitor being able to grant themselves elevated access, which the epic didn't
  explicitly rule out but seemed like the safer default for a healthcare-adjacent system.
- Doctor listing/search and availability listing are **public** (no auth) so a visitor
  can browse doctors and open slots before creating an account — only the actual
  booking action requires being logged in as a patient.
- A "slot" (`Availability`) and a "booking" (`Appointment`) are modelled as separate
  entities with a 1:1 relationship once booked; this keeps the availability calendar and
  the booking history independently queryable and keeps the double-booking constraint
  simple (`UNIQUE` on `availabilityId`).
- Cancellation reopens the slot rather than deleting it, so a doctor's calendar for that
  day is unaffected by a patient's cancellation.

### What's intentionally out of scope

- No email/SMS notifications on booking or cancellation.
- No recurring-availability generator (a doctor creates individual slots one at a time;
  the overlap check makes this safe to batch client-side if needed).
- No refresh-token flow — JWTs simply expire (`JWT_EXPIRES_IN`, default 1 day) and the
  user logs in again.

---

## 8. Testing

Unit tests (Jest) cover the core business logic in the `services/` layer — validation
rules, booking/cancellation rules, and ownership checks — using mocked Sequelize models
so they run instantly with no database required.

```bash
npm test
```

33 tests across 5 suites, all passing, covering:
- `availabilityService`: overlap detection, past-date/invalid-range rejection, delete rules
- `appointmentService`: booking (not-found/already-booked/past-slot/success), cancellation
  (not-found/ownership/already-cancelled/too-soon/success)
- `doctorService`: duplicate-email handling, create/update/delete flows
- `utils/pagination`, `utils/ApiError`

The booking endpoint's concurrency behavior (row-locking preventing double booking) was
additionally verified manually against a real PostgreSQL instance by firing 5 concurrent
`POST /appointments` requests at the same slot: exactly 1 returned `201`, the other 4
returned `409`.

---

## 9. Database

PostgreSQL via Sequelize, with migrations under `src/database/migrations` (run via
`sequelize-cli`) rather than `sequelize.sync()`, so schema changes are explicit and
reversible. A ready-to-restore backup (schema + seed data) is included in
`database_backup/`.

---

## 10. GitHub

This project is provided as a git repository (see the accompanying zip/`git log`).
To push it to your own GitHub:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```
