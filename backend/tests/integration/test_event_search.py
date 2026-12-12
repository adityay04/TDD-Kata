
from datetime import date, datetime, timedelta, timezone

import pytest

from app.database import SessionLocal
from app.models.user import User
from sqlalchemy import select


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


def create_event(client, token, event_code, name, venue, category, days, price):
    event_data = {
        "event_code": event_code,
        "name": name,
        "description": f"Description for {name}",
        "venue": venue,
        "category": category,
        "start_time": (
            datetime.now(timezone.utc) + timedelta(days=days)
        ).isoformat(),
        "price": price,
        "total_seats": 100,
    }

    response = client.post(
        "/api/events",
        json=event_data,
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 201
    return response.json()


def create_search_events(client):
    token = create_admin_token(client)

    create_event(
        client, token, "PYCONF2027", "Python Conference",
        "New Delhi Convention Centre", "Technology", 10, 500,
    )
    create_event(
        client, token, "MUSIC2027", "Music Festival",
        "Mumbai Arena", "Entertainment", 20, 1200,
    )
    create_event(
        client, token, "AI2027", "AI Summit",
        "New Delhi Convention Centre", "Technology", 30, 800,
    )
    return token


def test_search_events_by_name(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={"name": "Python"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "PYCONF2027"


def test_search_events_by_venue(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={"venue": "New Delhi"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_events_by_category(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={"category": "Technology"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_events_by_start_date(client):
    token = create_search_events(client)

    target_date = (
        datetime.now(timezone.utc) + timedelta(days=20)
    ).date()

    response = client.get(
        "/api/events/search",
        params={"start_date": target_date.isoformat()},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert all(
        datetime.fromisoformat(
    event["start_time"].replace("Z", "+00:00")
).date() >= target_date
        for event in response.json()
    )


def test_search_events_by_end_date(client):
    token = create_search_events(client)

    target_date = (
        datetime.now(timezone.utc) + timedelta(days=20)
    ).date()

    response = client.get(
        "/api/events/search",
        params={"end_date": target_date.isoformat()},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert all(
        datetime.fromisoformat(
    event["start_time"].replace("Z", "+00:00")
).date() <= target_date
        for event in response.json()
    )


def test_search_events_by_price_range(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={
            "min_price": 500,
            "max_price": 800,
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 2
    assert all(
        500 <= float(event["price"]) <= 800
        for event in response.json()
    )


def test_search_events_with_multiple_filters(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={
            "venue": "New Delhi",
            "category": "Technology",
            "min_price": 700,
            "max_price": 900,
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "AI2027"


def test_search_events_returns_empty_list_when_no_match(client):
    token = create_search_events(client)

    response = client.get(
        "/api/events/search",
        params={"category": "Sports"},
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json() == []
