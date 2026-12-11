
from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.schemas.booking import BookingCreate


def create_booking(
    db: Session,
    current_user: User,
    booking_data: BookingCreate,
) -> Booking | None:
    event = db.scalar(
        select(Event)
        .where(Event.id == booking_data.event_id)
        .with_for_update()
    )

    if event is None:
        return None

    if event.start_time <= datetime.now(timezone.utc):
        raise ValueError("Cannot book tickets for a past event")

    if event.available_seats < booking_data.tickets:
        raise ValueError("Not enough available seats")

    total_price = Decimal(event.price) * booking_data.tickets

    booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        tickets=booking_data.tickets,
        total_price=total_price,
        status="confirmed",
    )

    event.available_seats -= booking_data.tickets
    db.add(booking)

    try:
        db.commit()
        db.refresh(booking)
    except Exception:
        db.rollback()
        raise

    return booking


def cancel_booking(
    db: Session,
    booking_id: UUID,
    current_user: User,
) -> Booking | None:
    booking = db.scalar(
        select(Booking)
        .where(Booking.id == booking_id)
        .with_for_update()
    )

    if booking is None:
        return None

    if booking.user_id != current_user.id:
        db.rollback()
        raise PermissionError("You can only cancel your own bookings")

    if booking.status != "confirmed":
        db.rollback()
        raise ValueError("Booking has already been cancelled")

    event = db.scalar(
        select(Event)
        .where(Event.id == booking.event_id)
        .with_for_update()
    )

    if event is None:
        db.rollback()
        return None

    if event.start_time <= datetime.now(timezone.utc):
        db.rollback()
        raise ValueError("Cannot cancel booking after event has started")

    booking.status = "cancelled"
    event.available_seats += booking.tickets

    try:
        db.commit()
        db.refresh(booking)
    except Exception:
        db.rollback()
        raise

    return booking


def list_user_bookings(
    db: Session,
    current_user: User,
) -> list[Booking]:
    query = (
        select(Booking)
        .where(Booking.user_id == current_user.id)
        .order_by(Booking.booked_at.desc())
    )

    return list(db.scalars(query).all())
