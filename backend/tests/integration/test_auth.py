
from sqlalchemy import select
from app.database import SessionLocal
from app.models.user import User

def test_register_user_successfully(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Aditya"
    assert data["email"] == "aditya@example.com"
    assert data["role"] == "user"
    assert "password" not in data
    assert "password_hash" not in data


def test_register_user_with_existing_email(client):
    payload = {
        "name": "Aditya",
        "email": "aditya@example.com",
        "password": "SecurePassword123",
    }

    first_response = client.post(
        "/api/auth/register",
        json=payload,
    )

    second_response = client.post(
        "/api/auth/register",
        json=payload,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_register_user_with_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "invalid-email",
            "password": "SecurePassword123",
        },
    )

    assert response.status_code == 422


def test_register_user_with_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "aditya@example.com",
            "password": "123",
        },
    )

    assert response.status_code == 422

def test_password_is_stored_as_hash(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "hash@example.com",
            "password": "SecurePassword123",
        },
    )

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == "hash@example.com")
        )

        assert user.password_hash != "SecurePassword123"
        assert user.password_hash.startswith("$argon2")

def test_register_user_with_empty_name(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "",
            "email": "empty@example.com",
            "password": "SecurePassword123",
        },
    )

    assert response.status_code == 422

def test_login_with_valid_credentials(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    response = client.post(
        "/api/auth/login",
        data={
            "username": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"

def test_login_with_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    response = client.post(
        "/api/auth/login",
        data={
            "username": "aditya@example.com",
            "password": "WrongPassword123",
        },
    )

    assert response.status_code == 401

def test_login_with_nonexistent_email(client):
    response = client.post(
        "/api/auth/login",
        data={
            "username": "unknown@example.com",
            "password": "SecurePassword123",
        },
    )

    assert response.status_code == 401

def test_get_current_user_with_valid_token(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Aditya",
            "email": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    login_response = client.post(
        "/api/auth/login",
        data={
            "username": "aditya@example.com",
            "password": "SecurePassword123",
        },
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["email"] == "aditya@example.com"
    assert response.json()["name"] == "Aditya"
    assert response.json()["role"] == "user"

def test_get_current_user_without_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401

def test_get_current_user_with_invalid_token(client):
    response = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer invalid.token.value"},
    )

    assert response.status_code == 401