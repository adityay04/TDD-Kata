# Event Ticket Booking System

A full-stack TDD Kata application for discovering events, booking tickets, managing bookings, and administering event inventory.

## Technology

- Backend: Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL, JWT
- Frontend: React, Vite, React Router, Tailwind CSS, Axios
- Testing: pytest, Vitest, React Testing Library

## Features

- User registration, login, logout, and JWT session restoration
- Role-based admin authorization
- Event CRUD operations and seat inventory management
- Event search by name, venue, category, date range, and price range
- Ticket booking with integer quantity, availability, and past-event validation
- User booking history and cancellation before the event starts
- Responsive event, booking, and admin dashboards

## Repository structure

```text
backend/
  app/
  alembic/
  tests/
  docker-compose.yml
frontend/
  src/
  public/
prompts/
test-results/
screenshots/
```

## Local setup

### Prerequisites

- Docker Desktop
- Python 3.10+
- Node.js 20+

### 1. Start PostgreSQL

From the repository root:

```powershell
docker compose -f backend/docker-compose.yml up -d
```

This creates the `event_booking` database and a persistent PostgreSQL volume.

### 2. Configure the backend

```powershell
Copy-Item backend/.env.example backend/.env
Set-Location backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
alembic upgrade head
```

Update `SECRET_KEY` in `backend/.env` before running outside local development.

### 3. Run the backend

```powershell
Set-Location backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

API documentation:

- Swagger UI: http://localhost:8000/docs
- OpenAPI: http://localhost:8000/openapi.json

### 4. Configure and run the frontend

```powershell
Set-Location frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` if a backend URL other than `http://localhost:8000` is required.

Frontend: http://localhost:5173

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/events`
- `GET /api/events`
- `GET /api/events/search`
- `PUT /api/events/{event_id}`
- `DELETE /api/events/{event_id}`
- `POST /api/events/{event_id}/book`
- `POST /api/events/{event_id}/add-seats`
- `GET /api/bookings/me`
- `POST /api/bookings/{booking_id}/cancel`

All protected routes require `Authorization: Bearer <access-token>`.

## Test commands

Backend:

```powershell
Set-Location backend
.\venv\Scripts\Activate.ps1
python -m pytest --cov=app --cov-report=term-missing --cov-report=html
```

Frontend:

```powershell
Set-Location frontend
npm run test:run
npm run lint
npm run build
```

## Test report

Current reports are available in [test-results/](test-results/).

## Screenshots

Application screenshots are available in [screenshots/](screenshots/).

- [Login](screenshots/login.png)
- [Registration](screenshots/register.png)
- [Event dashboard](screenshots/events.png)
- [My Bookings](screenshots/my-bookings.png)
- [Admin dashboard](screenshots/admin.png)

## My AI Usage

- **GitHub Copilot / Copilot SDK in VS Code:** Used to analyze the existing repository, identify assessment gaps, implement FastAPI and React changes, write integration and component tests, debug failing tests, update API contracts, and prepare submission documentation.
- **Impact:** AI substantially accelerated repository inspection, implementation, test diagnosis, route corrections, and documentation. Application behavior and final code changes were reviewed and validated through test suites and builds.
- **Transparency:** The complete session export is retained under [prompts/](prompts/). No AI-generated credentials or secrets were added to the repository.

## Submission

Before submission:

1. Commit all source and documentation changes.
2. Confirm the repository is public or generate a git bundle.
3. Include `README.md`, screenshots, test reports, and `prompts/`.
