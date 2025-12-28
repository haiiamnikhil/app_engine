"""Application repository implementation."""
from typing import Optional, List
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

# Add shared module to path
from app.base_repository import BaseRepository

from app.models.application import Application
from app.models.shared_application import SharedApplication
from app.repositories.interfaces import AbstractApplicationRepository


class ApplicationRepository(BaseRepository[Application], AbstractApplicationRepository):
    """Concrete implementation of Application repository."""
    
    def __init__(self):
        """Initialize with Application model."""
        super().__init__(Application)
    
    async def get_by_name(self, db: AsyncSession, name: str) -> Optional[Application]:
        """Get application by name."""
        result = await db.execute(
            select(Application).where(Application.name == name)
        )
        return result.scalar_one_or_none()
    
    async def get_by_owner(self, db: AsyncSession, owner_id: UUID) -> List[Application]:
        """Get all applications owned by a user."""
        result = await db.execute(
            select(Application)
            .where(Application.owner_id == owner_id)
            .options(selectinload(Application.versions))
        )
        return list(result.scalars().all())

    async def get_by_owner_paginated(
        self, 
        db: AsyncSession, 
        owner_id: UUID, 
        skip: int = 0, 
        limit: int = 5
    ) -> List[Application]:
        """Get applications owned by a user with pagination."""
        result = await db.execute(
            select(Application)
            .where(Application.owner_id == owner_id)
            .options(selectinload(Application.versions))
            .offset(skip)
            .limit(limit)
            .order_by(Application.created_at.desc())
        )
        return list(result.scalars().all())

    async def count_by_owner(self, db: AsyncSession, owner_id: UUID) -> int:
        """Count applications owned by a user."""
        from sqlalchemy import func
        result = await db.execute(
            select(func.count(Application.id))
            .where(Application.owner_id == owner_id)
        )
        return result.scalar_one()

    async def get_all_paginated(
        self, 
        db: AsyncSession, 
        skip: int = 0, 
        limit: int = 5
    ) -> List[Application]:
        """Get all applications with pagination."""
        result = await db.execute(
            select(Application)
            .options(selectinload(Application.versions))
            .limit(limit)
            .offset(skip)
            .order_by(Application.created_at.desc())
        )
        return list(result.scalars().all())

    async def count_all(self, db: AsyncSession) -> int:
        """Count all applications."""
        from sqlalchemy import func
        result = await db.execute(
            select(func.count(Application.id))
        )
        return result.scalar_one()
    
    async def get_shared_with_user(self, db: AsyncSession, email: str) -> List[Application]:
        """Get applications shared with a user."""
        result = await db.execute(
            select(Application)
            .join(SharedApplication)
            .where(SharedApplication.user_email == email)
            .options(selectinload(Application.versions))
        )
        return list(result.scalars().all())
    
    async def update(self, db: AsyncSession, app: Application) -> Application:
        """Update an existing application."""
        await db.flush()
        await db.refresh(app)
        return app
    
    async def add_share(self, db: AsyncSession, app_id: UUID, email: str) -> None:
        """Share an application with a user."""
        shared = SharedApplication(application_id=app_id, user_email=email)
        db.add(shared)
        await db.flush()
    
    async def check_share_exists(self, db: AsyncSession, app_id: UUID, email: str) -> bool:
        """Check if application is already shared with user."""
        result = await db.execute(
            select(SharedApplication)
            .where(
                SharedApplication.application_id == app_id,
                SharedApplication.user_email == email
            )
        )
        return result.scalar_one_or_none() is not None
