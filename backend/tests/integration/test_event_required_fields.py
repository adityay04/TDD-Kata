
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select

from app.database import SessionLocal
from app.models.event import Event
from app.models.user import User


def create_admin_token(client):
    email = "admin@example.com"

    client.post(
        "/api/auth/register",
        json={
            "name": "Test Admin",
            "email": email,
            "password": "SecurePassword123",
        },
    )

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == email)
        )
        user.role = "admin"
        db.commit()

    response = client.post(
        "/api/auth/login",
        data={
            "username": email,
            "password": "SecurePassword123",
        },
    )

    return response.json()["access_token"]


def get_event_data():
    return {
        "event_code": "PYCONF2027",
        "name": "Python Conference",
        "description": "A Python developer conference",
        "venue": "New Delhi Convention Centre",
        "category": "Technology",
        "start_time": (
            datetime.now(timezone.utc) + timedelta(days=30)
        ).isoformat(),
        "price": 500,
        "total_seats": 100,
    }


def test_event_creation_requires_venue(client):
    token = create_admin_token(client)
    event_data = get_event_data()
    del event_data["venue"]

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_event_creation_requires_category(client):
    token = create_admin_token(client)
    event_data = get_event_data()
    del event_data["category"]

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


@pytest.mark.parametrize("field", ["venue", "category"])
def test_event_rejects_whitespace_only_venue_and_category(
    client,
    field,
):
    token = create_admin_token(client)
    event_data = get_event_data()
    event_data[field] = "   "

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_event_creation_persists_venue_and_category(client):
    token = create_admin_token(client)

    response = client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201

    response_data = response.json()

    assert response_data["venue"] == "New Delhi Convention Centre"
    assert response_data["category"] == "Technology"

    with SessionLocal() as db:
        event = db.scalar(
            select(Event).where(
                Event.event_code == "PYCONF2027"
            )
        )

        assert event is not None
        assert event.venue == "New Delhi Convention Centre"
        assert event.category == "Technology"
