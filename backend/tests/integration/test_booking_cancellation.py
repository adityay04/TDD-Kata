
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.database import SessionLocal
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User


def register_user(client, email):
    return client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": "SecurePassword123",
        },
    )


def login_user(client, email):
    response = client.post(
        "/api/auth/login",
        data={
            "username": email,
            "password": "SecurePassword123",
        },
    )

    return response.json()["access_token"]


def create_admin_token(client):
    email = "admin@example.com"
    register_user(client, email)

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == email)
        )
        user.role = "admin"
        db.commit()

    return login_user(client, email)


def create_user_token(client, email):
    register_user(client, email)
    return login_user(client, email)


def create_event(client, admin_token):
    event_data = {
        "event_code": "PYCONF2027",
        "name": "Python Conference",
        "description": "A developer conference",
        "venue": "New Delhi Convention Centre",
        "category": "Technology",
        "venue": "New Delhi Convention Centre",
        "category": "Technology",
        "start_time": (
            datetime.now(timezone.utc) + timedelta(days=30)
        ).isoformat(),
        "price": 500,
        "total_seats": 100,
    }

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 201

    return response.json()["id"]


def create_booking(client, user_token, event_id):
    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 2,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 201

    return response.json()["id"]


def test_user_can_cancel_own_booking_and_restore_seats(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)
    booking_id = create_booking(client, user_token, event_id)

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        booking = db.get(Booking, booking_id)

        assert event.available_seats == 100
        assert booking.status == "cancelled"


def test_unauthenticated_user_cannot_cancel_booking(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)
    booking_id = create_booking(client, user_token, event_id)

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
    )

    assert response.status_code == 401


def test_user_cannot_cancel_another_users_booking(client):
    admin_token = create_admin_token(client)
    owner_token = create_user_token(client, "owner@example.com")
    other_user_token = create_user_token(client, "other@example.com")
    event_id = create_event(client, admin_token)
    booking_id = create_booking(client, owner_token, event_id)

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {other_user_token}"},
    )

    assert response.status_code == 403

    with SessionLocal() as db:
        booking = db.get(Booking, booking_id)
        event = db.get(Event, event_id)

        assert booking.status == "confirmed"
        assert event.available_seats == 98


def test_user_cannot_cancel_booking_after_event_starts(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)
    booking_id = create_booking(client, user_token, event_id)

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        event.start_time = datetime.now(timezone.utc) - timedelta(minutes=1)
        db.commit()

    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        booking = db.get(Booking, booking_id)
        event = db.get(Event, event_id)

        assert booking.status == "confirmed"
        assert event.available_seats == 98


def test_user_cannot_cancel_booking_twice(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)
    booking_id = create_booking(client, user_token, event_id)

    first_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert first_response.status_code == 200

    second_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert second_response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event.available_seats == 100


def test_user_cannot_cancel_nonexistent_booking(client):
    user_token = create_user_token(client, "user@example.com")

    response = client.post(
        "/api/bookings/00000000-0000-0000-0000-000000000000/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 404
