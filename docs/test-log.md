# Automated Test Plan & Execution Log (`TEST`)

## Test Plan
Automated tests are written in `tests/test_api.py` using `pytest` and Flask's isolated test client backed by a temporary SQLite database per test run.

| Test ID | Scenario | Expected Outcome |
| :--- | :--- | :--- |
| `test_01_health_endpoint` | `GET /api/health` | `200 OK` with service status |
| `test_02_list_services` | `GET /api/services` | `200 OK` returning all 9 experiences |
| `test_03_availability_weekend_service` | `GET /api/availability` on Saturday | `200 OK` listing open weekend slots |
| `test_04_weekend_only_service_rejected_on_weekday` | `POST /api/bookings` for Knotless Braids on Wednesday | `400 Bad Request` enforcing weekend-only rule |
| `test_05_create_booking_success_and_pricing` | `POST /api/bookings` with fullness + length add-ons | `201 Created` with accurate ZAR total & deposit |
| `test_06_reject_double_booking` | Two `POST /api/bookings` requests for identical date + time | First returns `201`, second returns `409 Conflict` |
| `test_07_reject_booking_in_the_past` | `POST /api/bookings` with yesterday's date | `400 Bad Request` rejecting past appointment |
| `test_08_view_bookings_by_date` | `GET /api/bookings?date=YYYY-MM-DD` | `200 OK` returning matching date's bookings |
| `test_09_reschedule_booking` | `PATCH /api/bookings/<id>/reschedule` | `200 OK` updating booking date/time |
| `test_10_cancel_booking_frees_slot` | `PATCH /api/bookings/<id>/cancel` | `200 OK` (`cancelled`) and re-opens slot in `/api/availability` |

## Execution Log

### Run 1 — 2026-12-10
- **Command:** `pytest -v`
- **Environment:** Python 3.12, Flask 3.1.0, SQLite3
- **Result:** **10 passed, 0 failed** in 0.42s
- **Verification:** All double-booking (`409 Conflict`), past-booking (`400 Bad Request`), pricing calculation, rescheduling, and cancellation slot-release assertions passed.
