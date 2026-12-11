
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_admin_user
from app.database import get_db
from app.models.user import User
from app.schemas.event import EventCreate, EventResponse
from app.services.event_service import (
    create_event,
    delete_event,
    list_events,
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
    "",
    response_model=list[EventResponse],
)
def get_events(
    search: str | None = None,
    db: Session = Depends(get_db),
):
    return list_events(db, search)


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
