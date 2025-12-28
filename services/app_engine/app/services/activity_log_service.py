"""Activity Log Service."""
from uuid import UUID
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.activity_log import ActivityLog
from app.repositories.activity_log_repository import ActivityLogRepository


class ActivityLogService:
    """Service for Activity Log operations."""

    def __init__(self, session: AsyncSession):
        """Initialize service."""
        self.session = session
        self.repository = ActivityLogRepository()

    async def log_activity(self, user_id: UUID, action: str, details: Optional[str] = None, ip_address: Optional[str] = None, status: str = "success") -> ActivityLog:
        """Create a new activity log entry."""
        activity_log = ActivityLog(
            user_id=user_id,
            action=action,
            details=details,
            ip_address=ip_address,
            status=status
        )
        return await self.repository.create(self.session, activity_log)

    async def get_user_activities(self, user_id: UUID, limit: int = 50, offset: int = 0) -> List[ActivityLog]:
        """Get activity logs for a user."""
        return await self.repository.get_by_user_id(self.session, user_id, limit, offset)
