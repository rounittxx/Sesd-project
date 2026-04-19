# Class Diagram — MediCare

The diagram captures the major domain classes, the clean-architecture layers
they sit in, and the design patterns wired through them.

```mermaid
classDiagram
    %% ------- Domain model (OOP: inheritance, polymorphism) -------
    class User {
      <<abstract>>
      +string id
      +string name
      +string email
      -string passwordHash
      +string role
      +Date createdAt
      +comparePassword(pw) bool
      +toSafeJSON() object
    }

    class Patient {
      +string bloodGroup
      +Date dob
      +string phone
      +string address
    }

    class Doctor {
      +string specialisation
      +number consultationFee
      +string[] availableDays
      +string licenseNumber
      +bool active
    }

    class Admin {
      +string[] permissions
    }

    User <|-- Patient
    User <|-- Doctor
    User <|-- Admin

    %% ------- Other entities -------
    class Appointment {
      +string id
      +string patientId
      +string doctorId
      +Date slot
      +AppointmentStatus status
      +string reason
      +Date createdAt
      +cancel()
      +complete()
    }

    class Prescription {
      +string id
      +string appointmentId
      +string[] medicines
      +string notes
      +Date issuedAt
    }

    class Bill {
      +string id
      +string appointmentId
      +number amount
      +string currency
      +bool paid
      +Date issuedAt
    }

    Patient "1" --> "0..*" Appointment : books
    Doctor  "1" --> "0..*" Appointment : attends
    Appointment "1" --> "0..1" Prescription : has
    Appointment "1" --> "0..1" Bill : generates

    %% ------- Repository layer (Repository pattern) -------
    class IRepository~T~ {
      <<interface>>
      +findById(id) T
      +findAll(query) T[]
      +create(data) T
      +update(id, data) T
      +delete(id) void
    }

    class UserRepository
    class AppointmentRepository
    class PrescriptionRepository
    class BillRepository

    IRepository <|.. UserRepository
    IRepository <|.. AppointmentRepository
    IRepository <|.. PrescriptionRepository
    IRepository <|.. BillRepository

    %% ------- Service layer -------
    class AuthService {
      +register(dto) Token
      +login(dto) Token
    }
    class AppointmentService {
      +book(patientId, doctorId, slot) Appointment
      +cancel(id, userId) void
      +markCompleted(id) Appointment
    }
    class PrescriptionService
    class BillingService {
      -BillingStrategy strategy
      +setStrategy(s)
      +onAppointmentCompleted(appt)
    }

    AuthService --> UserRepository
    AuthService --> UserFactory
    AppointmentService --> AppointmentRepository
    AppointmentService --> NotificationHub
    PrescriptionService --> PrescriptionRepository
    BillingService --> BillRepository
    BillingService --> BillingStrategy

    %% ------- Controllers -------
    class AuthController
    class AppointmentController
    class PrescriptionController
    class BillController

    AuthController --> AuthService
    AppointmentController --> AppointmentService
    PrescriptionController --> PrescriptionService
    BillController --> BillingService

    %% ------- Design Patterns -------
    class Database {
      <<singleton>>
      -static instance
      +static getInstance() Database
      +connect()
    }

    class UserFactory {
      <<factory>>
      +create(role, dto) User
    }

    class BillingStrategy {
      <<interface>>
      +calculate(appt, doctor) number
    }
    class ConsultationStrategy
    class FollowUpStrategy
    class InsuranceCoveredStrategy
    BillingStrategy <|.. ConsultationStrategy
    BillingStrategy <|.. FollowUpStrategy
    BillingStrategy <|.. InsuranceCoveredStrategy

    class NotificationHub {
      <<observer>>
      -listeners
      +subscribe(event, fn)
      +publish(event, payload)
    }
    class LoggerObserver
    class InboxObserver
    NotificationHub o--> LoggerObserver
    NotificationHub o--> InboxObserver
```

## Design-pattern roles

| Pattern     | Class(es)                                           | Intent                                                             |
| ----------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| Singleton   | `Database`                                          | Exactly one MongoDB connection per process.                        |
| Factory     | `UserFactory`                                       | Hide concrete subclass construction (Patient / Doctor / Admin).    |
| Strategy    | `BillingStrategy` + three concrete strategies       | Swap billing logic without touching `BillingService`.              |
| Observer    | `NotificationHub`, `LoggerObserver`, `InboxObserver` | Decouple "appointment booked/completed" from its side effects.    |
| Repository  | `IRepository<T>` + four concrete repos              | Isolate Mongoose details from services.                            |
