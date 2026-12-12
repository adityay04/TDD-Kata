
from datetime import date
from decimal import Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_admin_user, get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingResponse, TicketBookingRequest
from app.schemas.event import AddSeatsRequest, EventCreate, EventResponse
from app.services.booking_service import create_booking
from app.services.event_service import (
    add_seats,
    create_event,
    delete_event,
    list_events,
    search_events,
    update_event,
)

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    try:
        return create_event(db, event_data)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.get(
    "/search",
    response_model=list[EventResponse],
)
def search_existing_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="start_date cannot be after end_date",
        )

    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="min_price cannot be greater than max_price",
            )

    return search_events(
        db=db,
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )


@router.get(
    "",
    response_model=list[EventResponse],
)
def get_events(
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_events(db, search)


@router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_event(
    event_id: UUID,
    booking_data: TicketBookingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        booking = create_booking(
            db,
            current_user,
            BookingCreate(event_id=event_id, tickets=booking_data.tickets),
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error

    if booking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    return booking


@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse,
)
def add_event_seats(
    event_id: UUID,
    seats_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    event = add_seats(db, event_id, seats_data.seats)

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    return event


@router.put(
    "/{event_id}",
    response_model=EventResponse,
)
def update_existing_event(
    event_id: UUID,
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    try:
        event = update_event(db, event_id, event_data)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    return event


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_existing_event(
    event_id: UUID,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    try:
        deleted = delete_event(db, event_id)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
