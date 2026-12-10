import os
import uuid
from datetime import datetime, date
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from src.db import get_connection, init_db
from src.services_data import (
    SERVICES,
    WEEKDAY_SLOTS,
    WEEKEND_SLOTS,
    compute_pricing,
    get_service_by_id,
)

PUBLIC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))


def _parse_datetime(date_str: str, time_str: str) -> datetime | None:
    try:
        return datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
    except (ValueError, TypeError):
        return None


def _is_weekend(date_obj: date) -> bool:
    return date_obj.weekday() in (5, 6)  # Saturday=5, Sunday=6


def _allowed_slots_for(date_obj: date, service: dict | None = None) -> list[str]:
    weekend = _is_weekend(date_obj)
    if service and not weekend and not service.get("weekday", True):
        return []
    return WEEKEND_SLOTS if weekend else WEEKDAY_SLOTS


def create_app(db_path: str | None = None) -> Flask:
    app = Flask(__name__, static_folder=PUBLIC_DIR, static_url_path="")
    CORS(app)
    app.config["DATABASE_PATH"] = db_path or os.environ.get("DATABASE_PATH")
    init_db(app.config["DATABASE_PATH"])

    def db():
        return get_connection(app.config["DATABASE_PATH"])

    # ---------- FRONTEND STATIC ROUTES (Stretch Deliverable) ----------
    @app.get("/")
    def index_page():
        return send_from_directory(PUBLIC_DIR, "index.html")

    @app.get("/<path:filename>")
    def static_pages(filename: str):
        file_path = os.path.join(PUBLIC_DIR, filename)
        if os.path.isfile(file_path):
            return send_from_directory(PUBLIC_DIR, filename)
        return jsonify({"error": "Resource not found"}), 404

    # ---------- ENDPOINT 1: HEALTH CHECK ----------
    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": "Rooted & Radiant Appointment Booking API",
            "version": "1.0.0",
        }), 200

    # ---------- ENDPOINT 2: PUBLIC CLIENT CONFIG ----------
    @app.get("/api/config")
    def public_config():
        return jsonify({
            "businessName": "Rooted & Radiant",
            "businessCity": "Pretoria",
            "stylistEmail": os.environ.get("STYLIST_EMAIL", "studio@rootedandradiant.co.za"),
            "googleMapsApiKey": os.environ.get("GOOGLE_MAPS_API_KEY", ""),
            "payfastMode": os.environ.get("PAYFAST_MODE", "sandbox"),
            "payfastMerchantId": os.environ.get("PAYFAST_MERCHANT_ID", "10000100"),
            "payfastMerchantKey": os.environ.get("PAYFAST_MERCHANT_KEY", "46f0cd694581a"),
            "payfastReturnUrl": os.environ.get("PAYFAST_RETURN_URL", "https://rootedandradiant.co.za/thank-you.html"),
            "payfastCancelUrl": os.environ.get("PAYFAST_CANCEL_URL", "https://rootedandradiant.co.za/book.html"),
            "payfastNotifyUrl": os.environ.get("PAYFAST_NOTIFY_URL", "https://rootedandradiant.co.za/payfast-notify"),
        }), 200

    # ---------- ENDPOINT 3: LIST SERVICES ----------
    @app.get("/api/services")
    def list_services():
        category = request.args.get("category")
        items = SERVICES if not category else [s for s in SERVICES if s["category"] == category]
        return jsonify({"services": items, "count": len(items)}), 200

    # ---------- ENDPOINT 4: CHECK AVAILABILITY BY DATE (& OPTIONAL SERVICE) ----------
    @app.get("/api/availability")
    def get_availability():
        date_str = request.args.get("date", "").strip()
        service_id = request.args.get("service_id", "").strip()

        if not date_str:
            return jsonify({"error": "Query parameter 'date' (YYYY-MM-DD) is required."}), 400

        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD."}), 400

        service = None
        if service_id:
            service = get_service_by_id(service_id)
            if not service:
                return jsonify({"error": f"Unknown service_id '{service_id}'."}), 404

        allowed = _allowed_slots_for(target_date, service)
        if not allowed:
            return jsonify({
                "date": date_str,
                "service_id": service_id or None,
                "available_slots": [],
                "booked_slots": [],
                "message": "This experience is reserved for weekends only (Saturday or Sunday).",
            }), 200

        with db() as conn:
            rows = conn.execute(
                "SELECT booking_time FROM bookings WHERE booking_date = ? AND status = 'confirmed'",
                (date_str,),
            ).fetchall()
        booked_times = {r["booking_time"] for r in rows}

        now = datetime.now()
        available = []
        for slot in allowed:
            slot_dt = _parse_datetime(date_str, slot)
            if slot_dt and slot_dt <= now:
                continue
            if slot not in booked_times:
                available.append(slot)

        return jsonify({
            "date": date_str,
            "service_id": service_id or None,
            "available_slots": available,
            "booked_slots": sorted(booked_times),
        }), 200

    # ---------- ENDPOINT 5: CREATE BOOKING ----------
    @app.post("/api/bookings")
    def create_booking():
        payload = request.get_json(silent=True) or {}
        required = ["service_id", "date", "time", "location", "client_name", "client_phone", "client_email"]
        missing = [f for f in required if not str(payload.get(f, "")).strip()]
        if missing:
            return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

        service = get_service_by_id(payload["service_id"].strip())
        if not service:
            return jsonify({"error": f"Invalid service_id '{payload['service_id']}'."}), 404

        date_str = payload["date"].strip()
        time_str = payload["time"].strip()
        booking_dt = _parse_datetime(date_str, time_str)
        if not booking_dt:
            return jsonify({"error": "Invalid date or time format. Use YYYY-MM-DD and HH:MM."}), 400

        if booking_dt <= datetime.now():
            return jsonify({"error": "Cannot create a booking in the past. Please choose a future date and time."}), 400

        allowed_slots = _allowed_slots_for(booking_dt.date(), service)
        if not allowed_slots:
            return jsonify({"error": "This experience is reserved for weekends only (Saturday or Sunday)."}), 400
        if time_str not in allowed_slots:
            return jsonify({"error": f"Time slot '{time_str}' is not available on {date_str}."}), 400

        fullness = payload.get("fullness")
        length = payload.get("length")
        total_amount, deposit_amount = compute_pricing(service, fullness, length)

        with db() as conn:
            conflict = conn.execute(
                "SELECT id FROM bookings WHERE booking_date = ? AND booking_time = ? AND status = 'confirmed'",
                (date_str, time_str),
            ).fetchone()
            if conflict:
                return jsonify({
                    "error": f"Double-booking rejected: {date_str} at {time_str} is already reserved."
                }), 409

            reference = f"RR-{uuid.uuid4().hex[:8].upper()}"
            created_at = datetime.now().isoformat(timespec="seconds")
            cursor = conn.execute(
                """
                INSERT INTO bookings (
                    reference, service_id, service_name, fullness, length,
                    booking_date, booking_time, location, hairpiece, notes,
                    client_name, client_phone, client_email,
                    total_amount, deposit_amount, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
                """,
                (
                    reference,
                    service["id"],
                    service["name"],
                    fullness,
                    length,
                    date_str,
                    time_str,
                    payload["location"].strip(),
                    payload.get("hairpiece", "Londie London (standard)").strip(),
                    payload.get("notes", "").strip(),
                    payload["client_name"].strip(),
                    payload["client_phone"].strip(),
                    payload["client_email"].strip(),
                    total_amount,
                    deposit_amount,
                    created_at,
                ),
            )
            booking_id = cursor.lastrowid
            row = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()

        return jsonify({"message": "Booking confirmed.", "booking": dict(row)}), 201

    # ---------- ENDPOINT 6: VIEW BOOKINGS (ALL OR BY DATE) ----------
    @app.get("/api/bookings")
    def list_bookings():
        date_str = request.args.get("date", "").strip()
        status = request.args.get("status", "").strip()

        query = "SELECT * FROM bookings WHERE 1=1"
        params = []
        if date_str:
            try:
                datetime.strptime(date_str, "%Y-%m-%d")
            except ValueError:
                return jsonify({"error": "Invalid date format. Expected YYYY-MM-DD."}), 400
            query += " AND booking_date = ?"
            params.append(date_str)
        if status:
            query += " AND status = ?"
            params.append(status)

        query += " ORDER BY booking_date ASC, booking_time ASC"
        with db() as conn:
            rows = conn.execute(query, params).fetchall()

        return jsonify({"bookings": [dict(r) for r in rows], "count": len(rows)}), 200

    # ---------- ENDPOINT 7: RESCHEDULE BOOKING ----------
    @app.patch("/api/bookings/<int:booking_id>/reschedule")
    def reschedule_booking(booking_id: int):
        payload = request.get_json(silent=True) or {}
        new_date = str(payload.get("date", "")).strip()
        new_time = str(payload.get("time", "")).strip()

        if not new_date or not new_time:
            return jsonify({"error": "Both 'date' and 'time' are required to reschedule."}), 400

        new_dt = _parse_datetime(new_date, new_time)
        if not new_dt:
            return jsonify({"error": "Invalid date or time format. Use YYYY-MM-DD and HH:MM."}), 400

        if new_dt <= datetime.now():
            return jsonify({"error": "Cannot reschedule a booking into the past."}), 400

        with db() as conn:
            existing = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()
            if not existing:
                return jsonify({"error": f"Booking {booking_id} not found."}), 404
            if existing["status"] == "cancelled":
                return jsonify({"error": "Cancelled bookings cannot be rescheduled."}), 400

            service = get_service_by_id(existing["service_id"])
            allowed_slots = _allowed_slots_for(new_dt.date(), service)
            if not allowed_slots or new_time not in allowed_slots:
                return jsonify({"error": f"Slot {new_time} on {new_date} is invalid for this experience."}), 400

            conflict = conn.execute(
                "SELECT id FROM bookings WHERE booking_date = ? AND booking_time = ? AND status = 'confirmed' AND id != ?",
                (new_date, new_time, booking_id),
            ).fetchone()
            if conflict:
                return jsonify({
                    "error": f"Double-booking rejected: {new_date} at {new_time} is already reserved."
                }), 409

            conn.execute(
                "UPDATE bookings SET booking_date = ?, booking_time = ? WHERE id = ?",
                (new_date, new_time, booking_id),
            )
            updated = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()

        return jsonify({"message": "Booking rescheduled.", "booking": dict(updated)}), 200

    # ---------- ENDPOINT 8: CANCEL BOOKING ----------
    @app.patch("/api/bookings/<int:booking_id>/cancel")
    def cancel_booking(booking_id: int):
        with db() as conn:
            existing = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()
            if not existing:
                return jsonify({"error": f"Booking {booking_id} not found."}), 404
            if existing["status"] == "cancelled":
                return jsonify({"error": "Booking is already cancelled."}), 400

            conn.execute("UPDATE bookings SET status = 'cancelled' WHERE id = ?", (booking_id,))
            updated = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()

        return jsonify({"message": "Booking cancelled.", "booking": dict(updated)}), 200

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=os.environ.get("FLASK_ENV") == "development")
