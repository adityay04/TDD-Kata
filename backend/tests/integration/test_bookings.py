
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import select

from app.database import SessionLocal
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


def create_user_token(client, email="user@example.com"):
    register_user(client, email)
    return login_user(client, email)


def create_event(client, admin_token, start_time=None, total_seats=100):
    if start_time is None:
        start_time = datetime.now(timezone.utc) + timedelta(days=30)

    event_data = {
        "event_code": "PYCONF2027",
        "name": "Python Conference",
        "description": "A developer conference",
        "venue": "New Delhi Convention Centre",
        "category": "Technology",
        "venue": "New Delhi Convention Centre",
        "category": "Technology",
        "start_time": start_time.isoformat(),
        "price": 500,
        "total_seats": total_seats,
    }

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 201

    return response.json()["id"]


def test_unauthenticated_user_cannot_book_tickets(client):
    admin_token = create_admin_token(client)
    event_id = create_event(client, admin_token)

    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 2,
        },
    )

    assert response.status_code == 401


def test_user_can_book_tickets_successfully(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(client, admin_token)

    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 2,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 201
    assert response.json()["event_id"] == event_id
    assert response.json()["tickets"] == 2
    assert Decimal(response.json()["total_price"]) == Decimal("1000.00")
    assert response.json()["status"] == "confirmed"

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event.available_seats == 98


def test_user_cannot_book_zero_tickets(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(client, admin_token)

    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 0,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 422


def test_user_cannot_book_more_tickets_than_available(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(
        client,
        admin_token,
        total_seats=5,
    )

    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 6,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event.available_seats == 5


def test_user_cannot_book_past_event(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)

    past_event_id = create_event(
        client,
        admin_token,
        start_time=datetime.now(timezone.utc) - timedelta(days=1),
    )

    response = client.post(
        "/api/bookings",
        json={
            "event_id": past_event_id,
            "tickets": 1,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, past_event_id)

        assert event.available_seats == 100


def test_booking_preserves_original_ticket_price(client):
    admin_token = create_admin_token(client)
    user_token = create_user_token(client)
    event_id = create_event(client, admin_token)

    response = client.post(
        "/api/bookings",
        json={
            "event_id": event_id,
            "tickets": 2,
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 201

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        event.price = Decimal("900.00")
        db.commit()

        booking_price = Decimal(response.json()["total_price"])

        assert booking_price == Decimal("1000.00")
