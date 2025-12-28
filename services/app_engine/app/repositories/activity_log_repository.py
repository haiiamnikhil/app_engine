"""Activity Log Repository."""
from uuid import UUID
from typing import List
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.activity_log import ActivityLog
from app.base_repository import BaseRepository


class ActivityLogRepository(BaseRepository[ActivityLog]):
    """Repository for Activity Log operations."""

    def __init__(self):
        """Initialize repository."""
        super().__init__(ActivityLog)

    async def get_by_user_id(self, db: AsyncSession, user_id: UUID, limit: int = 50, offset: int = 0) -> List[ActivityLog]:
        """Get activity logs for a specific user."""
        query = select(ActivityLog).where(
            ActivityLog.user_id == user_id
        ).order_by(
            desc(ActivityLog.created_at)
        ).limit(limit).offset(offset)
        
        result = await db.execute(query)
        return list(result.scalars().all())
