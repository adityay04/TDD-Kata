
from uuid import UUID

from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.schemas.event import EventCreate


def create_event(db: Session, event_data: EventCreate) -> Event:
    existing_event = db.scalar(
        select(Event).where(
            Event.event_code == event_data.event_code
        )
    )

    if existing_event:
        raise ValueError("Event code already exists")

    event = Event(
        event_code=event_data.event_code,
        name=event_data.name,
        description=event_data.description,
        start_time=event_data.start_time,
        price=event_data.price,
        total_seats=event_data.total_seats,
        available_seats=event_data.total_seats,
    )

    db.add(event)

    try:
        db.commit()
        db.refresh(event)
    except IntegrityError:
        db.rollback()
        raise ValueError("Event code already exists")

    return event


def list_events(
    db: Session,
    search: str | None = None,
) -> list[Event]:
    query = select(Event)

    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.where(
            or_(
                Event.name.ilike(search_term),
                Event.event_code.ilike(search_term),
            )
        )

    query = query.order_by(Event.start_time.asc())

    return list(db.scalars(query).all())


def update_event(
    db: Session,
    event_id: UUID,
    event_data: EventCreate,
) -> Event | None:
    event = db.get(Event, event_id)

    if event is None:
        return None

    existing_event = db.scalar(
        select(Event).where(
            Event.event_code == event_data.event_code,
            Event.id != event_id,
        )
    )

    if existing_event:
        raise ValueError("Event code already exists")

    booked_seats = event.total_seats - event.available_seats

    if event_data.total_seats < booked_seats:
        raise ValueError(
            "Total seats cannot be less than already booked seats"
        )

    event.event_code = event_data.event_code
    event.name = event_data.name
    event.description = event_data.description
    event.start_time = event_data.start_time
    event.price = event_data.price
    event.total_seats = event_data.total_seats
    event.available_seats = event_data.total_seats - booked_seats

    try:
        db.commit()
        db.refresh(event)
    except IntegrityError:
        db.rollback()
        raise ValueError("Event code already exists")

    return event


def delete_event(db: Session, event_id: UUID) -> bool:
    event = db.scalar(
        select(Event)
        .where(Event.id == event_id)
        .with_for_update()
    )

    if event is None:
        return False

    existing_booking = db.scalar(
        select(Booking.id)
        .where(Booking.event_id == event_id)
        .limit(1)
    )

    if existing_booking is not None:
        raise ValueError(
            "Cannot delete an event that has booking history"
        )

    db.delete(event)
    db.commit()

    return True
