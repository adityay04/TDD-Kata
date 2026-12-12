
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BookingCreate(BaseModel):
    event_id: UUID
    tickets: int = Field(ge=1)


class TicketBookingRequest(BaseModel):
    tickets: int = Field(ge=1)


class BookingResponse(BaseModel):
    id: UUID
    user_id: UUID
    event_id: UUID
    tickets: int
    total_price: Decimal
    status: str
    booked_at: datetime

    model_config = ConfigDict(from_attributes=True)
