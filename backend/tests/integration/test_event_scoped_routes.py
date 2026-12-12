from datetime import datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import select

from app.database import SessionLocal
from app.models.event import Event
from app.models.user import User


def register_user(client, email):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": "SecurePassword123",
        },
    )
    assert response.status_code == 201


def login_user(client, email):
    response = client.post(
        "/api/auth/login",
        data={"username": email, "password": "SecurePassword123"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def create_admin_token(client):
    register_user(client, "admin@example.com")

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == "admin@example.com")
        )
        user.role = "admin"
        db.commit()

    return login_user(client, "admin@example.com")


def create_event(client, token):
    response = client.post(
        "/api/events",
        json={
            "event_code": "ROUTE2027",
            "name": "Route Test Event",
            "description": "Tests event-scoped routes",
            "venue": "Test Venue",
            "category": "Technology",
            "start_time": (
                datetime.now(timezone.utc) + timedelta(days=30)
            ).isoformat(),
            "price": 499,
            "total_seats": 100,
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_event_scoped_booking_route_books_tickets(client):
    admin_token = create_admin_token(client)
    event_id = create_event(client, admin_token)
    register_user(client, "user@example.com")
    user_token = login_user(client, "user@example.com")

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 201
    assert response.json()["event_id"] == event_id
    assert response.json()["tickets"] == 3
    assert Decimal(response.json()["total_price"]) == Decimal("1497.00")

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        assert event.available_seats == 97


def test_event_scoped_add_seats_route_requires_admin(client):
    admin_token = create_admin_token(client)
    event_id = create_event(client, admin_token)
    register_user(client, "user@example.com")
    user_token = login_user(client, "user@example.com")

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 25},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 403


def test_event_scoped_add_seats_route_updates_inventory(client):
    admin_token = create_admin_token(client)
    event_id = create_event(client, admin_token)

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 25},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200
    assert response.json()["total_seats"] == 125
    assert response.json()["available_seats"] == 125
