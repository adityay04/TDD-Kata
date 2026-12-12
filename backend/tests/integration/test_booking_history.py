
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.database import SessionLocal
from app.models.booking import Booking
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
    start_time = datetime.now(timezone.utc) + timedelta(days=30)

    response = client.post(
        "/api/events",
        json={
            "event_code": "PYCONF2027",
            "name": "Python Conference",
            "description": "A developer conference",
            "venue": "New Delhi Convention Centre",
            "category": "Technology",
            "venue": "New Delhi Convention Centre",
            "category": "Technology",
            "start_time": start_time.isoformat(),
            "price": 500,
            "total_seats": 100,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 201

    return response.json()["id"]


def book_tickets(client, user_token, event_id, tickets=2):
    return client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": tickets,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )


def test_user_can_view_own_bookings(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)

    booking_response = book_tickets(
        client,
        user_token,
        event_id,
    )

    assert booking_response.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == booking_response.json()["id"]
    assert response.json()[0]["status"] == "confirmed"


def test_user_can_view_cancelled_bookings(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)

    booking_response = book_tickets(
        client,
        user_token,
        event_id,
    )

    booking_id = booking_response.json()["id"]

    cancellation_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert cancellation_response.status_code == 200

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == booking_id
    assert response.json()[0]["status"] == "cancelled"


def test_user_cannot_view_another_users_bookings(client):
    admin_token = create_admin_token(client)
    first_user_token = create_user_token(
        client,
        "first@example.com",
    )
    second_user_token = create_user_token(
        client,
        "second@example.com",
    )
    event_id = create_event(client, admin_token)

    first_booking = book_tickets(
        client,
        first_user_token,
        event_id,
    )

    second_booking = book_tickets(
        client,
        second_user_token,
        event_id,
    )

    assert first_booking.status_code == 201
    assert second_booking.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {first_user_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == first_booking.json()["id"]


def test_unauthenticated_user_cannot_view_bookings(client):
    response = client.get("/api/bookings/me")

    assert response.status_code == 401


def test_bookings_are_returned_newest_first(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client, "user@example.com")
    event_id = create_event(client, admin_token)

    first_booking = book_tickets(
        client,
        user_token,
        event_id,
    )

    second_booking = book_tickets(
        client,
        user_token,
        event_id,
    )

    assert first_booking.status_code == 201
    assert second_booking.status_code == 201

    with SessionLocal() as db:
        first = db.get(Booking, first_booking.json()["id"])
        second = db.get(Booking, second_booking.json()["id"])

        first.booked_at = datetime(2026, 1, 1, tzinfo=timezone.utc)
        second.booked_at = datetime(2026, 2, 1, tzinfo=timezone.utc)

        db.commit()

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200

    returned_ids = [booking["id"] for booking in response.json()]

    assert returned_ids == [
        second_booking.json()["id"],
        first_booking.json()["id"],
    ]
