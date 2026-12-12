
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


def create_user_token(client):
    email = "user@example.com"
    register_user(client, email)
    return login_user(client, email)


def create_event(client, token):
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
        headers={"Authorization": f"Bearer {token}"},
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


def test_unauthenticated_user_cannot_delete_event(client):
    token = create_admin_token(client)
    event_id = create_event(client, token)

    response = client.delete(f"/api/events/{event_id}")

    assert response.status_code == 401


def test_regular_user_cannot_delete_event(client):
    admin_token = create_admin_token(client)
    event_id = create_event(client, admin_token)

    user_token = create_user_token(client)

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 403


def test_admin_can_delete_event(client):
    token = create_admin_token(client)
    event_id = create_event(client, token)

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 204

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event is None


def test_admin_cannot_delete_nonexistent_event(client):
    token = create_admin_token(client)

    response = client.delete(
        "/api/events/00000000-0000-0000-0000-000000000000",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404


def test_admin_cannot_delete_event_with_confirmed_booking(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(client, admin_token)

    booking_id = create_booking(client, user_token, event_id)

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        booking = db.get(Booking, booking_id)

        assert event is not None
        assert booking is not None
        assert booking.status == "confirmed"


def test_admin_cannot_delete_event_with_cancelled_booking(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(client, admin_token)

    booking_id = create_booking(client, user_token, event_id)

    cancellation_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert cancellation_response.status_code == 200

    response = client.delete(
        f"/api/events/{event_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        booking = db.get(Booking, booking_id)

        assert event is not None
        assert booking is not None
        assert booking.status == "cancelled"
