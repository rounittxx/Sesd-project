# Sequence Diagram — End-to-End Appointment Flow

This is the **main flow** of MediCare: a patient signs up, books an
appointment with a doctor, the doctor later marks it completed, issues a
prescription and the system generates a bill.

```mermaid
sequenceDiagram
    autonumber
    actor P as Patient
    actor D as Doctor
    participant FE as React Frontend
    participant API as Express API
    participant AuthC as AuthController
    participant AuthS as AuthService
    participant UF as UserFactory
    participant UR as UserRepository
    participant AC as AppointmentController
    participant AS as AppointmentService
    participant AR as AppointmentRepository
    participant NH as NotificationHub (Observer)
    participant PC as PrescriptionController
    participant PS as PrescriptionService
    participant BS as BillingService
    participant Strat as BillingStrategy
    participant DB as MongoDB

    Note over P,FE: 1. Sign up
    P->>FE: Fill signup form
    FE->>API: POST /auth/signup
    API->>AuthC: signup(req)
    AuthC->>AuthS: register(dto)
    AuthS->>UF: create("patient", dto)
    UF-->>AuthS: Patient instance
    AuthS->>UR: save(user)
    UR->>DB: insert
    DB-->>UR: saved doc
    AuthS-->>AuthC: {token, user}
    AuthC-->>FE: 201 {token, user}

    Note over P,FE: 2. Book appointment
    P->>FE: Pick doctor & slot
    FE->>API: POST /appointments (JWT)
    API->>AC: book(req)
    AC->>AS: book(patientId, doctorId, slot)
    AS->>AR: findConflict(doctorId, slot)
    AR->>DB: query
    DB-->>AR: none
    AS->>AR: create(appointment)
    AR->>DB: insert
    DB-->>AR: saved doc
    AS->>NH: publish("APPOINTMENT_BOOKED", appt)
    NH-->>NH: notify all observers (logger, inbox)
    AS-->>AC: appointment
    AC-->>FE: 201 appointment

    Note over D,FE: 3. Doctor completes appointment
    D->>FE: Open today's schedule
    FE->>API: GET /appointments/today (JWT)
    API-->>FE: list
    D->>FE: Mark completed + enter prescription
    FE->>API: PATCH /appointments/:id/complete
    API->>AC: complete(req)
    AC->>AS: markCompleted(id)
    AS->>AR: updateStatus(id, COMPLETED)
    AS->>NH: publish("APPOINTMENT_COMPLETED", appt)
    FE->>API: POST /prescriptions
    API->>PC: create(req)
    PC->>PS: create(dto)
    PS->>DB: insert
    PS-->>PC: prescription

    Note over BS,DB: 4. Generate bill (triggered by completion event)
    NH->>BS: onAppointmentCompleted(appt)
    BS->>Strat: calculate(appt, doctor)
    Strat-->>BS: amount
    BS->>DB: insert bill
    BS-->>NH: bill

    Note over P,FE: 5. Patient sees results
    P->>FE: Refresh dashboard
    FE->>API: GET /prescriptions/me, /bills/me
    API-->>FE: prescription + bill
    FE-->>P: render
```

## Notes on the flow

- Steps **1–2** show the two request/response paths that involve the user
  directly. JWT is issued on signup/login and carried on every subsequent
  request.
- Step **3** is the only *state-changing* moment in the lifecycle: it
  transitions `status = COMPLETED`, which then *publishes an event* through
  the **NotificationHub** (Observer pattern).
- Step **4** is decoupled from HTTP entirely — `BillingService` subscribes
  to `APPOINTMENT_COMPLETED` and uses the current **BillingStrategy** to
  compute the amount, so switching to an insurance-covered strategy never
  requires editing the controller or the service that fires the event.
- Step **5** is two independent GETs the patient's dashboard issues in
  parallel.
