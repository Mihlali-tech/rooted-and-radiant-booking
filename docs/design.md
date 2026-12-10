# System Design — Rooted & Radiant Appointment Booking API (`DESN`)

## 1. Overview
Rooted & Radiant is a private mobile hair studio in Pretoria. Previously, appointments were coordinated manually via WhatsApp, risking double bookings and unclear deposit calculations. This system pairs a **Python Flask + SQLite REST API** with a responsive **HTML/CSS/JS booking front end** so clients can inspect real-time slot availability, customize service fullness/length, and lock in appointments without double-booking conflicts.

## 2. REST API Endpoints

| Method | Endpoint | Purpose | Success | Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health and version check | `200 OK` | — |
| `GET` | `/api/config` | Exposes safe runtime config from `.env` | `200 OK` | — |
| `GET` | `/api/services` | Lists all 9 hair experiences (filterable by `?category=`) | `200 OK` | — |
| `GET` | `/api/availability` | Returns open and booked slots for `?date=YYYY-MM-DD&service_id=` | `200 OK` | `400`, `404` |
| `POST` | `/api/bookings` | Creates a confirmed booking, calculates total/deposit, blocks past & double bookings | `201 Created` | `400`, `404`, `409 Conflict` |
| `GET` | `/api/bookings` | Lists bookings, optionally filtered by `?date=YYYY-MM-DD` and `?status=` | `200 OK` | `400` |
| `PATCH` | `/api/bookings/<id>/reschedule` | Moves an existing confirmed booking to a new valid future slot | `200 OK` | `400`, `404`, `409 Conflict` |
| `PATCH` | `/api/bookings/<id>/cancel` | Cancels a booking and releases its time slot | `200 OK` | `400`, `404` |

## 3. Relational Data Model (`bookings` table in SQLite)

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal booking identifier |
| `reference` | `TEXT` | `UNIQUE NOT NULL` | Client-facing reference (e.g. `RR-A1B2C3D4`) |
| `service_id` | `TEXT` | `NOT NULL` | Foreign key to service catalog (`knotless`, `silk-press`, etc.) |
| `service_name` | `TEXT` | `NOT NULL` | Display name of the selected experience |
| `fullness` | `TEXT` | `NULLABLE` | Optional fullness tier (`Fine`, `Classic`, `Full`) |
| `length` | `TEXT` | `NULLABLE` | Optional length tier (`Short`, `Shoulder`, `Mid-back`, etc.) |
| `booking_date` | `TEXT` | `NOT NULL` | ISO date (`YYYY-MM-DD`) |
| `booking_time` | `TEXT` | `NOT NULL` | 24-hour slot (`HH:MM`) |
| `location` | `TEXT` | `NOT NULL` | Client home address in Pretoria/surrounds |
| `hairpiece` | `TEXT` | `NOT NULL` | Londie London standard or client's own hair |
| `notes` | `TEXT` | `NULLABLE` | Optional client preferences |
| `client_name` | `TEXT` | `NOT NULL` | Client full name |
| `client_phone` | `TEXT` | `NOT NULL` | Client contact number |
| `client_email` | `TEXT` | `NOT NULL` | Client email address |
| `total_amount` | `INTEGER` | `NOT NULL` | Calculated total price in ZAR |
| `deposit_amount` | `INTEGER` | `NOT NULL` | Deposit due upfront in ZAR |
| `status` | `TEXT` | `NOT NULL DEFAULT 'confirmed'` | `confirmed` or `cancelled` |
| `created_at` | `TEXT` | `NOT NULL` | ISO-8601 creation timestamp |

## 4. Booking Flow Diagram

```text
[Client Browser: book.html]
        │
        ├── 1. GET /api/services ──────────────► [Flask API] ──► Service Catalog & Pricing Rules
        │
        ├── 2. GET /api/availability?date=... ─► [Flask API] ──► [SQLite: bookings]
        │                                             │
        │                                  Filters past slots,
        │                                  weekend-only rules,
        │                                  and confirmed slots
        │
        ├── 3. POST /api/bookings ─────────────► [Flask API]
        │                                             ├── Rejects past dates/times (400)
        │                                             ├── Rejects weekday booking for weekend-only style (400)
        │                                             ├── Rejects double booking on same date+time (409)
        │                                             └── Inserts confirmed booking & returns RR-XXXXXXXX (201)
        │
        └── 4. Optional PayFast Checkout ──────► [PayFast Sandbox/Live]
```
