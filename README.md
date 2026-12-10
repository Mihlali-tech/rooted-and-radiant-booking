# Rooted & Radiant — Appointment Booking REST API & Studio Web App

![CI Pipeline](https://github.com/mihlali-tech/rooted-and-radiant-booking/actions/workflows/ci.yml/badge.svg)

A full-stack Appointment Booking REST API built with **Python (Flask)** and **SQLite**, paired with the **Rooted & Radiant** private mobile hair studio web front end. It replaces manual WhatsApp scheduling with real-time slot availability, dynamic fullness/length pricing, double-booking prevention, and PayFast deposit checkout.

---

## Run It (Fresh Machine Setup)

### Option 1: Local Python Virtual Environment
```bash
# 1. Clone the repository
git clone https://github.com/mihlali-tech/rooted-and-radiant-booking.git
cd rooted-and-radiant-booking

# 2. Create and activate a virtual environment
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
source .venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment variables
cp .env.example .env

# 5. Run the automated test suite
pytest -v

# 6. Start the server (API + Web UI on http://localhost:5000)
python -m src.app
```

### Option 2: Docker
```bash
docker build -t rooted-radiant-api:1.0.0 .
docker run -p 5000:5000 --env-file .env.example rooted-radiant-api:1.0.0
```
Open `http://localhost:5000/book.html` in your browser to test the live booking flow against the REST API.

---

## API Endpoints Summary
- `GET /api/health` — API health & version check
- `GET /api/config` — Public client configuration sourced from environment variables
- `GET /api/services` — List all 9 hair experiences (supports `?category=`)
- `GET /api/availability?date=YYYY-MM-DD&service_id=...` — Check open & booked time slots
- `POST /api/bookings` — Create a booking (rejects past dates and `409` double bookings)
- `GET /api/bookings?date=YYYY-MM-DD` — View bookings (all or filtered by date)
- `PATCH /api/bookings/<id>/reschedule` — Move a booking to a new valid slot
- `PATCH /api/bookings/<id>/cancel` — Cancel a booking and release its time slot

---

## SFIA Level 3 Evidence Sheet (Project 1)

| SFIA Skill | Code | Evidence Statement | Linked Deliverable |
| :--- | :--- | :--- | :--- |
| **Programming / Software Development** | `PROG` | Built an 8-endpoint Flask + SQLite REST API with modular service pricing, conflict validation, and an integrated HTML/CSS/JS booking front end. | `src/app.py`, `src/db.py`, `public/script.js` |
| **Systems Design** | `DESN` | Designed the REST endpoint contract, SQLite `bookings` relational schema, and end-to-end booking flow diagram matching the implementation. | `docs/design.md` |
| **Configuration Management** | `CFMG` | Structured feature-branch Git workflow with pull requests, semantic release tag `v1.0.0`, `.env.example` secret isolation, and release notes. | `CHANGELOG.md`, `.env.example`, Git tag `v1.0.0` |
| **Testing** | `TEST` | Authored a 10-case `pytest` test plan and automated test suite verifying pricing, double-booking `409` conflicts, past-date rejection, rescheduling, and cancellation. | `tests/test_api.py`, `docs/test-log.md` |
| **Systems Integration & Build** | `SINT` | Configured GitHub Actions CI pipeline to automatically install dependencies and execute `pytest` on every push and pull request. | `.github/workflows/ci.yml` |
| **System Software** | `SYSP` | Packaged the application in a reproducible Python 3.12 + Gunicorn `Dockerfile` and documented fresh-machine virtual environment and Docker setup steps. | `Dockerfile`, `README.md` |
