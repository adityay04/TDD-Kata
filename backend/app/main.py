
from fastapi import FastAPI

from app.api.auth import router as auth_router


app = FastAPI(
    title="Event Ticket Booking API",
    description="REST API for event ticket booking",
    version="1.0.0",
)

app.include_router(auth_router)
