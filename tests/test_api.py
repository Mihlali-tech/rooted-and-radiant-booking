from datetime import datetime, timedelta
import pytest
from src.app import create_app


def next_saturday() -> str:
    today = datetime.now().date()
    days_ahead = (5 - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return (today + timedelta(days=days_ahead)).isoformat()


def next_wednesday() -> str:
    today = datetime.now().date()
    days_ahead = (2 - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return (today + timedelta(days=days_ahead)).isoformat()


@pytest.fixture
def client(tmp_path):
    db_file = str(tmp_path / "test_bookings.db")
    app = create_app(db_path=db_file)
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


def test_01_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"


def test_02_list_services(client):
    res = client.get("/api/services")
    assert res.status_code == 200
    data = res.get_json()
    assert data["count"] == 9
    assert any(s["id"] == "knotless" for s in data["services"])


def test_03_availability_weekend_service(client):
    sat = next_saturday()
    res = client.get(f"/api/availability?date={sat}&service_id=knotless")
    assert res.status_code == 200
    data = res.get_json()
    assert "09:00" in data["available_slots"]


def test_04_weekend_only_service_rejected_on_weekday(client):
    wed = next_wednesday()
    res = client.post(
        "/api/bookings",
        json={
            "service_id": "knotless",
            "date": wed,
            "time": "08:00",
            "location": "123 Lynnwood Rd, Pretoria",
            "client_name": "Thandi Mokoena",
            "client_phone": "0821234567",
            "client_email": "thandi@example.com",
        },
    )
    assert res.status_code == 400
    assert "weekends only" in res.get_json()["error"].lower()


def test_05_create_booking_success_and_pricing(client):
    sat = next_saturday()
    res = client.post(
        "/api/bookings",
        json={
            "service_id": "knotless",
            "fullness": "Fine",
            "length": "Mid-back",
            "date": sat,
            "time": "10:00",
            "location": "45 Waterkloof Ave, Pretoria",
            "client_name": "Lerato Khumalo",
            "client_phone": "0839876543",
            "client_email": "lerato@example.com",
        },
    )
    assert res.status_code == 201
    booking = res.get_json()["booking"]
    assert booking["total_amount"] == 1550  # 950 + 300 + 300
    assert booking["deposit_amount"] == 460  # round(1550 * 0.3 / 10) * 10
    assert booking["status"] == "confirmed"


def test_06_reject_double_booking(client):
    sat = next_saturday()
    payload = {
        "service_id": "silk-press",
        "date": sat,
        "time": "11:00",
        "location": "10 Menlyn Maine, Pretoria",
        "client_name": "Naledi Dlamini",
        "client_phone": "0712223333",
        "client_email": "naledi@example.com",
    }
    first = client.post("/api/bookings", json=payload)
    assert first.status_code == 201

    second = client.post("/api/bookings", json=payload)
    assert second.status_code == 409
    assert "double-booking" in second.get_json()["error"].lower()


def test_07_reject_booking_in_the_past(client):
    yesterday = (datetime.now().date() - timedelta(days=1)).isoformat()
    res = client.post(
        "/api/bookings",
        json={
            "service_id": "executive-refresh",
            "date": yesterday,
            "time": "08:00",
            "location": "Brooklyn, Pretoria",
            "client_name": "Zanele Nkosi",
            "client_phone": "0724445555",
            "client_email": "zanele@example.com",
        },
    )
    assert res.status_code == 400
    assert "past" in res.get_json()["error"].lower()


def test_08_view_bookings_by_date(client):
    sat = next_saturday()
    client.post(
        "/api/bookings",
        json={
            "service_id": "silk-press",
            "date": sat,
            "time": "12:00",
            "location": "Hatfield, Pretoria",
            "client_name": "Buhle Sithole",
            "client_phone": "0736667777",
            "client_email": "buhle@example.com",
        },
    )
    res = client.get(f"/api/bookings?date={sat}")
    assert res.status_code == 200
    data = res.get_json()
    assert data["count"] == 1
    assert data["bookings"][0]["booking_time"] == "12:00"


def test_09_reschedule_booking(client):
    sat = next_saturday()
    created = client.post(
        "/api/bookings",
        json={
            "service_id": "silk-press",
            "date": sat,
            "time": "13:00",
            "location": "Irene, Pretoria",
            "client_name": "Ayanda Zulu",
            "client_phone": "0748889999",
            "client_email": "ayanda@example.com",
        },
    ).get_json()["booking"]

    res = client.patch(
        f"/api/bookings/{created['id']}/reschedule",
        json={"date": sat, "time": "15:00"},
    )
    assert res.status_code == 200
    assert res.get_json()["booking"]["booking_time"] == "15:00"


def test_10_cancel_booking_frees_slot(client):
    sat = next_saturday()
    created = client.post(
        "/api/bookings",
        json={
            "service_id": "executive-refresh",
            "date": sat,
            "time": "14:00",
            "location": "Centurion",
            "client_name": "Kamohelo Maseko",
            "client_phone": "0761112222",
            "client_email": "kamo@example.com",
        },
    ).get_json()["booking"]

    cancel_res = client.patch(f"/api/bookings/{created['id']}/cancel")
    assert cancel_res.status_code == 200
    assert cancel_res.get_json()["booking"]["status"] == "cancelled"

    avail_res = client.get(f"/api/availability?date={sat}&service_id=executive-refresh")
    assert "14:00" in avail_res.get_json()["available_slots"]
