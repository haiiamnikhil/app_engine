"""Version repository implementation."""
from typing import Optional, List
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

# Add shared module to path
from app.base_repository import BaseRepository

from app.models.version import Version
from app.repositories.interfaces import AbstractVersionRepository


class VersionRepository(BaseRepository[Version], AbstractVersionRepository):
    """Concrete implementation of Version repository."""
    
    def __init__(self):
        """Initialize with Version model."""
        super().__init__(Version)
    
    async def get_by_app_id(self, db: AsyncSession, app_id: UUID) -> List[Version]:
        """Get all versions for an application."""
        result = await db.execute(
            select(Version)
            .where(Version.application_id == app_id)
            .order_by(Version.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def get_by_app_and_version(
        self, 
        db: AsyncSession, 
        app_id: UUID, 
        version_id: UUID
    ) -> Optional[Version]:
        """Get a specific version of an application."""
        result = await db.execute(
            select(Version)
            .where(
                Version.application_id == app_id,
                Version.id == version_id
            )
        )
        return result.scalar_one_or_none()
