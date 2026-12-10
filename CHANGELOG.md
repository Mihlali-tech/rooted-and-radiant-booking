# Changelog

All notable changes to the **Rooted & Radiant Appointment Booking API** are documented in this file.

## [v1.0.0] - 2026-12-10
### Added
- **REST API (`src/app.py`, `src/db.py`, `src/services_data.py`):** 8 endpoints covering health check, runtime public config, service catalog, live date/service availability, booking creation, date-filtered booking lookup, rescheduling, and cancellation.
- **Conflict & Business-Rule Validation:** Automatic rejection of double bookings (`409 Conflict`), past timestamps (`400 Bad Request`), and weekday bookings for weekend-only braid/loc experiences.
- **Refactored Front End (`public/`):** Fixed CSS universal selector syntax (`*`) and stylesheet link (`style.css`), moved credentials out of `config.js` into `.env` / `/api/config`, and connected `book.html` and `services.html` directly to the live REST API.
- **Automated Test Suite (`tests/test_api.py`, `docs/test-log.md`):** 10 `pytest` unit/integration tests covering all endpoints and edge cases.
- **CI/CD & Containerization (`.github/workflows/ci.yml`, `Dockerfile`):** GitHub Actions workflow running `pytest` on every push/PR and a production-ready Gunicorn Docker image.
- **Documentation (`docs/design.md`, `README.md`):** Architecture flow diagram, SQLite schema, endpoint table, setup instructions, and SFIA Level 3 evidence mapping.
