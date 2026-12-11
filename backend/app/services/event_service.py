from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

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