# MediCare — Hospital / Clinic Management System

## Project Idea

MediCare is a full-stack web application that digitises the day-to-day
operations of a small-to-mid-size clinic. It gives three categories of users
(**Patient**, **Doctor**, **Admin**) a single place to book appointments,
issue prescriptions, generate bills and keep patient records in one source of
truth.

The project is built as a Software Engineering & System Design (SESD)
submission and therefore puts deliberate emphasis on:

- Object-oriented design of the domain model (encapsulation, inheritance,
  polymorphism between user roles and billing strategies).
- A clean, layered backend architecture: **Routes → Controllers → Services →
  Repositories → Models**, so business logic never leaks into HTTP handlers
  or into Mongoose schemas.
- Concrete use of classic design patterns — **Singleton** for the DB
  connection, **Factory** for user creation, **Strategy** for billing,
  **Observer** for appointment notifications and the **Repository** pattern
  for every data-access class.
- A typed, role-aware React frontend that consumes the REST API.

## Scope

In scope for this submission:

- Role-based authentication (JWT) with three roles: `patient`, `doctor`,
  `admin`.
- Patient self-registration and doctor onboarding by admin.
- Browsing doctors by specialisation and their weekly availability.
- Appointment booking, rescheduling and cancellation.
- Doctors issuing prescriptions for completed appointments.
- Automatic bill generation for completed appointments with pluggable
  billing strategies (consultation, follow-up, insurance-covered).
- Admin dashboard to manage users, view all appointments and revenue.

Out of scope (intentionally, to keep the submission focused):

- Real payment gateway integration — bills are "settled" by an admin flag.
- Real-time video consultation.
- Email/SMS delivery — the Observer layer exposes hooks and logs to the
  console; a real channel (SES, Twilio) can be plugged in later.

## Key Features

- **Authentication & Authorisation** — JWT with bcrypt-hashed passwords and
  role-guard middleware on every protected route.
- **Doctor directory** — list / search by specialisation; patients see only
  `active` doctors.
- **Appointment lifecycle** — `PENDING → CONFIRMED → COMPLETED | CANCELLED`
  with double-booking prevention at the service layer.
- **Prescriptions** — one prescription per completed appointment, viewable
  by both patient and doctor.
- **Billing strategies** — the same `BillingService` produces different
  totals depending on which `BillingStrategy` is plugged in, demonstrating
  open/closed principle.
- **Notifications (Observer)** — booking an appointment notifies all
  registered listeners (logger, in-memory inbox), decoupling side-effects
  from core logic.
- **Admin analytics** — counts of users, appointments per status and
  revenue totals.

## Primary User Journeys

1. Patient signs up → logs in → picks a doctor → books an available slot →
   receives a confirmation in their inbox → attends appointment → sees the
   prescription and bill in their dashboard.
2. Doctor logs in → sees today's schedule → marks an appointment as
   completed → writes the prescription → system auto-generates the bill.
3. Admin logs in → adds new doctors → monitors appointments and revenue.

## Deliverables Map

| Rubric requirement                     | Where it lives                               |
| -------------------------------------- | -------------------------------------------- |
| OOP principles                         | `backend/src/models`, `backend/src/patterns` |
| Clean architecture                     | `backend/src/{controllers,services,repositories}` |
| Design patterns                        | `backend/src/patterns/*` + README table      |
| Consistent, meaningful commits         | Git history (one commit per logical layer)   |
| Frontend (25%)                         | `frontend/`                                  |
| Backend (75%)                          | `backend/`                                   |
