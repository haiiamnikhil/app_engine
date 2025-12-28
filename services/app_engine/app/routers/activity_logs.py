"""Activity Log Router."""
from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.activity_log import ActivityLogResponse
from app.services.activity_log_service import ActivityLogService

router = APIRouter(
    prefix="/activity-logs",
    tags=["activity-logs"],
    responses={404: {"description": "Not found"}},
)


@router.get("/{user_id}", response_model=List[ActivityLogResponse])
async def get_user_activities(
    user_id: UUID,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """Get activity logs for a specific user."""
    service = ActivityLogService(db)
    return await service.get_user_activities(user_id, limit, offset)
