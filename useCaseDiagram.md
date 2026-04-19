# Use Case Diagram — MediCare

Three primary actors interact with the system: **Patient**, **Doctor** and
**Admin**. A generic **User** parent actor groups the authentication use
cases that every role shares.

```mermaid
flowchart LR
    %% Actors
    Patient((Patient))
    Doctor((Doctor))
    Admin((Admin))

    %% System boundary
    subgraph MediCare["MediCare System"]
        UC1([Sign Up])
        UC2([Login])
        UC3([Logout])

        UC4([Search / Browse Doctors])
        UC5([Book Appointment])
        UC6([Cancel Appointment])
        UC7([View My Appointments])
        UC8([View My Prescription])
        UC9([View / Pay Bill])

        UC10([View Today's Schedule])
        UC11([Mark Appointment Completed])
        UC12([Issue Prescription])
        UC13([View Patient History])

        UC14([Manage Users])
        UC15([Onboard Doctor])
        UC16([View All Appointments])
        UC17([View Revenue Dashboard])
    end

    %% Shared auth
    Patient --- UC1
    Patient --- UC2
    Patient --- UC3
    Doctor --- UC2
    Doctor --- UC3
    Admin --- UC2
    Admin --- UC3

    %% Patient use cases
    Patient --- UC4
    Patient --- UC5
    Patient --- UC6
    Patient --- UC7
    Patient --- UC8
    Patient --- UC9

    %% Doctor use cases
    Doctor --- UC10
    Doctor --- UC11
    Doctor --- UC12
    Doctor --- UC13

    %% Admin use cases
    Admin --- UC14
    Admin --- UC15
    Admin --- UC16
    Admin --- UC17

    %% Includes / extends
    UC5 -. include .-> UC2
    UC11 -. triggers .-> UC12
    UC11 -. triggers .-> UC9
```

## Use Case Summary

### Patient
- **Sign Up / Login / Logout** — JWT-based.
- **Search Doctors** — filter by specialisation, view availability.
- **Book Appointment** — pick a slot; system validates double-booking.
- **Cancel Appointment** — only while status is `PENDING` or `CONFIRMED`.
- **View Prescription / Bill** — after the appointment is `COMPLETED`.

### Doctor
- **View Today's Schedule** — confirmed appointments for the day.
- **Mark Completed** — transitions the appointment and fires an Observer
  event that triggers prescription entry and bill generation.
- **Issue Prescription** — linked 1:1 to a completed appointment.

### Admin
- **Onboard Doctor** — create a doctor account with specialisation and fee.
- **Manage Users** — deactivate/reactivate accounts.
- **View All Appointments / Revenue** — analytics dashboard.
