# ER Diagram — MediCare

MongoDB stores data as documents in collections. The ER diagram below shows
the logical entities, their fields and their relationships. On disk, each
box corresponds to a Mongoose collection; `_id` is the primary key.

```mermaid
erDiagram
    USER ||--o{ APPOINTMENT : "books (as Patient)"
    USER ||--o{ APPOINTMENT : "attends (as Doctor)"
    APPOINTMENT ||--o| PRESCRIPTION : "has"
    APPOINTMENT ||--o| BILL : "generates"

    USER {
        ObjectId _id PK
        string   name
        string   email "unique"
        string   passwordHash
        string   role  "patient | doctor | admin"
        string   phone
        string   bloodGroup     "patient only"
        date     dob            "patient only"
        string   specialisation "doctor only"
        number   consultationFee "doctor only"
        string[] availableDays  "doctor only"
        string   licenseNumber  "doctor only"
        boolean  active
        date     createdAt
        date     updatedAt
    }

    APPOINTMENT {
        ObjectId _id PK
        ObjectId patientId FK
        ObjectId doctorId FK
        date     slot "indexed (doctorId, slot) unique"
        string   status "PENDING | CONFIRMED | COMPLETED | CANCELLED"
        string   reason
        date     createdAt
        date     updatedAt
    }

    PRESCRIPTION {
        ObjectId _id PK
        ObjectId appointmentId FK "unique"
        string[] medicines
        string   notes
        date     issuedAt
    }

    BILL {
        ObjectId _id PK
        ObjectId appointmentId FK "unique"
        number   amount
        string   currency
        string   strategy "consultation | followUp | insurance"
        boolean  paid
        date     issuedAt
    }
```

## Relationship notes

- **User ↔ Appointment** — one user (patient) books many appointments; one
  user (doctor) attends many appointments. Both relations flow through the
  same `USER` collection thanks to the single-table / discriminator design.
- **Appointment ↔ Prescription** — zero-or-one. A prescription only exists
  after an appointment has been completed. `appointmentId` is unique to
  prevent duplicates.
- **Appointment ↔ Bill** — zero-or-one. A bill is auto-created by the
  `BillingService` when an appointment transitions to `COMPLETED`, via the
  Observer event.

## Indexes

| Collection     | Index                                  | Why                         |
| -------------- | -------------------------------------- | --------------------------- |
| `users`        | `{ email: 1 }` unique                  | Login lookup.               |
| `appointments` | `{ doctorId: 1, slot: 1 }` unique      | Prevent double booking.     |
| `appointments` | `{ patientId: 1, createdAt: -1 }`      | Patient dashboard sort.     |
| `prescriptions`| `{ appointmentId: 1 }` unique          | One prescription per appt.  |
| `bills`        | `{ appointmentId: 1 }` unique          | One bill per appt.          |
