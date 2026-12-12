
from datetime import datetime, timedelta, timezone

import pytest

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


def promote_user_to_admin(email):
    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == email)
        )
        user.role = "admin"
        db.commit()


def get_event_data():
    return {
        "event_code": "PYCONF2027",
        "name": "Python Conference",
        "description": "A Python developer conference",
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


def create_admin_token(client, email="admin@example.com"):
    register_user(client, email)
    promote_user_to_admin(email)
    return login_user(client, email)


def create_event_for_update(client):
    token = create_admin_token(client)

    response = client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201

    return token, response.json()["id"]


def test_unauthenticated_user_cannot_create_event(client):
    response = client.post(
        "/api/events",
        json=get_event_data(),
    )

    assert response.status_code == 401


def test_regular_user_cannot_create_event(client):
    email = "user@example.com"

    register_user(client, email)
    token = login_user(client, email)

    response = client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403


def test_admin_can_create_event(client):
    token = create_admin_token(client)

    response = client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201

    response_data = response.json()

    assert response_data["event_code"] == "PYCONF2027"
    assert response_data["name"] == "Python Conference"
    assert response_data["price"] == "500.00"
    assert response_data["total_seats"] == 100
    assert response_data["available_seats"] == 100

    with SessionLocal() as db:
        event = db.scalar(
            select(Event).where(
                Event.event_code == "PYCONF2027"
            )
        )

        assert event is not None
        assert event.name == "Python Conference"
        assert event.available_seats == 100


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("event_code", "   "),
        ("name", "   "),
        ("description", "   "),
    ],
)
def test_event_rejects_whitespace_only_fields(
    client,
    field,
    value,
):
    token = create_admin_token(client)

    event_data = get_event_data()
    event_data[field] = value

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_event_code_is_unique_case_insensitively(client):
    token = create_admin_token(client)

    headers = {"Authorization": f"Bearer {token}"}

    first_response = client.post(
        "/api/events",
        json=get_event_data(),
        headers=headers,
    )

    assert first_response.status_code == 201

    duplicate_data = get_event_data()
    duplicate_data["event_code"] = "pyconf2027"

    second_response = client.post(
        "/api/events",
        json=duplicate_data,
        headers=headers,
    )

    assert second_response.status_code == 409


def test_event_rejects_negative_price(client):
    token = create_admin_token(client)

    event_data = get_event_data()
    event_data["price"] = -100

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_event_rejects_zero_seats(client):
    token = create_admin_token(client)

    event_data = get_event_data()
    event_data["total_seats"] = 0

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_event_rejects_non_integer_seats(client):
    token = create_admin_token(client)

    event_data = get_event_data()
    event_data["total_seats"] = 10.5

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 422


def test_anyone_can_list_events(client):
    token = create_admin_token(client)

    client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "PYCONF2027"


def test_list_events_returns_empty_list_when_no_events_exist(client):
    token = create_admin_token(client)
    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json() == []


def test_users_can_search_events_by_name(client):
    token = create_admin_token(client)

    client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    response = client.get(
        "/api/events",
        params={"search": "Python"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Python Conference"


def test_users_can_search_events_by_event_code(client):
    token = create_admin_token(client)

    client.post(
        "/api/events",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    response = client.get(
        "/api/events",
        params={"search": "PYCONF"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "PYCONF2027"


def test_search_returns_empty_list_when_no_events_match(client):
    token = create_admin_token(client)
    response = client.get(
        "/api/events",
        params={"search": "Nonexistent"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json() == []


def test_unauthenticated_user_cannot_update_event(client):
    _, event_id = create_event_for_update(client)

    response = client.put(
        f"/api/events/{event_id}",
        json=get_event_data(),
    )

    assert response.status_code == 401


def test_regular_user_cannot_update_event(client):
    _, event_id = create_event_for_update(client)

    email = "regular@example.com"
    register_user(client, email)
    user_token = login_user(client, email)

    response = client.put(
        f"/api/events/{event_id}",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 403


def test_admin_can_update_event(client):
    token, event_id = create_event_for_update(client)

    updated_data = get_event_data()
    updated_data["name"] = "Advanced Python Conference"
    updated_data["description"] = "An advanced Python event"
    updated_data["price"] = 750

    response = client.put(
        f"/api/events/{event_id}",
        json=updated_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Advanced Python Conference"
    assert response.json()["description"] == "An advanced Python event"
    assert response.json()["price"] == "750.00"

    with SessionLocal() as db:
        event = db.get(Event, event_id)

        assert event.name == "Advanced Python Conference"
        assert event.price == 750


def test_admin_cannot_update_nonexistent_event(client):
    token = create_admin_token(client)

    response = client.put(
        "/api/events/00000000-0000-0000-0000-000000000001",
        json=get_event_data(),
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404
