# MediCare — Hospital / Clinic Management System

SESD semester project. A small full-stack web app to run a clinic:
patients book appointments, doctors mark them completed and add
prescriptions, bills get generated automatically.

## Tech stack

| Layer    | Tech                                      |
| -------- | ----------------------------------------- |
| Frontend | React 18 + TypeScript + Vite              |
| Backend  | Node.js + Express + TypeScript            |
| Database | MongoDB (via Mongoose)                    |
| Auth     | JSON Web Tokens (role-based, 3 roles)     |

## Folder layout

```
.
├── idea.md
├── useCaseDiagram.md
├── sequenceDiagram.md
├── classDiagram.md
├── ErDiagram.md
├── backend/
│   └── src/
│       ├── config/         # env + Database singleton
│       ├── models/         # Mongoose schemas (User, Appointment, ...)
│       ├── repositories/   # Data-access layer (Repository pattern)
│       ├── services/       # Business logic
│       ├── controllers/    # Express handlers (thin)
│       ├── routes/         # URL → controller wiring
│       ├── middleware/     # auth, error handler
│       ├── patterns/       # Factory, Strategy, Observer
│       ├── utils/          # ApiError, logger, seed script
│       ├── app.ts          # express app builder
│       └── server.ts       # entry point
└── frontend/
    └── src/
        ├── api/            # axios client
        ├── context/        # AuthContext
        ├── components/     # Navbar, ProtectedRoute
        ├── pages/          # Login, Signup, Dashboard, Doctors, ...
        └── App.tsx
```

## OOP & Design patterns used

| Pattern    | Where                                              | Why                                                           |
| ---------- | -------------------------------------------------- | ------------------------------------------------------------- |
| Singleton  | `backend/src/config/database.ts`                   | Only one Mongo connection per process.                        |
| Factory    | `backend/src/patterns/UserFactory.ts`              | Build the right "kind" of user (patient/doctor/admin) cleanly. |
| Strategy   | `backend/src/patterns/BillingStrategy.ts`          | Swap billing logic (consultation / follow-up / insurance).    |
| Observer   | `backend/src/patterns/NotificationHub.ts`          | Fire events when appointments change; listeners react.        |
| Repository | `backend/src/repositories/*`                       | Hide Mongoose from the service layer.                         |

Inheritance is shown at the domain level — `User` is the parent and
`Patient`, `Doctor`, `Admin` extend it (see `classDiagram.md`).
On disk they live in one collection with a `role` discriminator, which
is a common and practical choice for MongoDB.

## Running the project

### Prerequisites

- Node.js 18+
- MongoDB running locally at `mongodb://localhost:27017` (or set `MONGO_URI`)

### 1. Backend

```bash
cd backend
cp .env.example .env        # adjust secrets if you like
npm install
npm run seed                # creates an admin + sample doctor + patient
npm run dev                 # starts on http://localhost:4000
```

Default seeded accounts:

| Role    | Email                     | Password    |
| ------- | ------------------------- | ----------- |
| Admin   | admin@medicare.local      | Admin@123   |
| Doctor  | anita@medicare.local      | Doctor@123  |
| Doctor  | vikram@medicare.local     | Doctor@123  |
| Patient | rohan@medicare.local      | Patient@123 |

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:5173
```

Vite proxies `/api` to the backend, so you don't need to touch CORS for dev.

## Main REST endpoints (backend)

| Method | Path                                | Who          | What                                   |
| ------ | ----------------------------------- | ------------ | -------------------------------------- |
| POST   | `/api/auth/signup`                  | public       | Patient signs up                       |
| POST   | `/api/auth/login`                   | public       | Any user logs in                       |
| POST   | `/api/auth/admin/create`            | admin        | Create doctor/admin accounts           |
| GET    | `/api/users/doctors`                | auth         | List active doctors                    |
| POST   | `/api/appointments`                 | patient      | Book a slot                            |
| GET    | `/api/appointments/mine`            | auth         | List appointments for me               |
| GET    | `/api/appointments/today`           | doctor       | Today's schedule                       |
| PATCH  | `/api/appointments/:id/cancel`      | owner        | Cancel                                 |
| PATCH  | `/api/appointments/:id/complete`    | doctor       | Mark completed → fires Observer event  |
| POST   | `/api/prescriptions`                | doctor       | Add prescription for completed appt    |
| GET    | `/api/prescriptions/mine`           | patient      | My prescriptions                       |
| GET    | `/api/bills/mine`                   | patient      | My bills                               |
| PATCH  | `/api/bills/:id/pay`                | auth         | Mark bill paid                         |
| POST   | `/api/bills/strategy`               | admin        | Change active billing strategy         |
| GET    | `/api/admin/dashboard`              | admin        | Counts + revenue                       |

## Evaluation mapping (for the rubric)

- **OOP principles** → User hierarchy, encapsulated services, polymorphic
  `BillingStrategy`.
- **Clean architecture** → Routes → Controllers → Services → Repositories →
  Models. No layer skips the one above it.
- **Design patterns** → See the table above.
- **Consistent Git commits** → The commit history has one commit per
  layer (docs → models → repositories → patterns → services → controllers
  → routes → frontend → README).

## Notes

- Payments are simulated — `PATCH /bills/:id/pay` just flips `paid=true`.
  A real gateway (Razorpay / Stripe) would slot into the `BillingService`.
- Notifications are logged to the console and kept in an in-memory inbox.
  The Observer plumbing is already in place, so adding email/SMS is a
  one-file change.
