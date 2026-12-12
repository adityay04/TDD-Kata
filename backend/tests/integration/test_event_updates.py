
from datetime import datetime, timedelta, timezone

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


def get_event_data(event_code, name):
    return {
        "event_code": event_code,
        "name": name,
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


def create_event(client, token, event_code, name):
    response = client.post(
        "/api/events",
        json=get_event_data(event_code, name),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201

    return response.json()["id"]


def test_admin_cannot_update_event_with_existing_event_code(client):
    token = create_admin_token(client)

    first_event_id = create_event(
        client,
        token,
        "PYCONF2027",
        "Python Conference",
    )

    create_event(
        client,
        token,
        "JSCONF2027",
        "JavaScript Conference",
    )

    updated_data = get_event_data(
        "JSCONF2027",
        "Updated Python Conference",
    )

    response = client.put(
        f"/api/events/{first_event_id}",
        json=updated_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 409


def test_admin_cannot_reduce_capacity_below_booked_seats(client):
    token = create_admin_token(client)

    event_id = create_event(
        client,
        token,
        "PYCONF2027",
        "Python Conference",
    )

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        event.available_seats = 70
        db.commit()

    updated_data = get_event_data(
        "PYCONF2027",
        "Python Conference",
    )
    updated_data["total_seats"] = 20

    response = client.put(
        f"/api/events/{event_id}",
        json=updated_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 409

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event.total_seats == 100
        assert event.available_seats == 70


def test_increasing_capacity_preserves_booked_seats(client):
    token = create_admin_token(client)

    event_id = create_event(
        client,
        token,
        "PYCONF2027",
        "Python Conference",
    )

    with SessionLocal() as db:
        event = db.get(Event, event_id)
        event.available_seats = 70
        db.commit()

    updated_data = get_event_data(
        "PYCONF2027",
        "Python Conference",
    )
    updated_data["total_seats"] = 120

    response = client.put(
        f"/api/events/{event_id}",
        json=updated_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["total_seats"] == 120
    assert response.json()["available_seats"] == 90
