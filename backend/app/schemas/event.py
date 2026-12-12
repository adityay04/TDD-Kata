
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class EventCreate(BaseModel):
    event_code: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=1)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    start_time: AwareDatetime
    price: Decimal = Field(
        ge=0,
        max_digits=10,
        decimal_places=2,
    )
    total_seats: int = Field(ge=1)

    @field_validator("event_code")
    @classmethod
    def normalize_event_code(cls, value: str) -> str:
        normalized = value.strip().upper()

        if len(normalized) < 2:
            raise ValueError("Event code must contain at least 2 characters")

        return normalized

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        normalized = value.strip()

        if len(normalized) < 2:
            raise ValueError("Event name must contain at least 2 characters")

        return normalized

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        normalized = value.strip()

        if not normalized:
            raise ValueError("Event description cannot be empty")

        return normalized

    @field_validator("venue", "category")
    @classmethod
    def validate_required_text_fields(cls, value: str) -> str:
        normalized = value.strip()

        if not normalized:
            raise ValueError("This field cannot be empty")

        return normalized


class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1)


class EventResponse(BaseModel):
    id: UUID
    event_code: str
    name: str
    description: str
    venue: str
    category: str
    start_time: datetime
    price: Decimal
    total_seats: int
    available_seats: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
