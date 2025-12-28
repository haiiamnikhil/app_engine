"""Repository interfaces for app_engine service."""
from abc import ABC, abstractmethod
from typing import Optional, List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.application import Application
from app.models.version import Version


class AbstractApplicationRepository(ABC):
    """Abstract interface for Application repository."""
    
    @abstractmethod
    async def get_by_id(self, db: AsyncSession, app_id: UUID) -> Optional[Application]:
        """Get application by ID."""
        pass
    
    @abstractmethod
    async def get_by_name(self, db: AsyncSession, name: str) -> Optional[Application]:
        """Get application by name."""
        pass
    
    @abstractmethod
    async def get_by_owner(self, db: AsyncSession, owner_id: UUID) -> List[Application]:
        """Get all applications owned by a user."""
        pass
    
    @abstractmethod
    async def get_shared_with_user(self, db: AsyncSession, email: str) -> List[Application]:
        """Get applications shared with a user."""
        pass
    
    @abstractmethod
    async def create(self, db: AsyncSession, app: Application) -> Application:
        """Create a new application."""
        pass
    
    @abstractmethod
    async def update(self, db: AsyncSession, app: Application) -> Application:
        """Update an existing application."""
        pass
    
    @abstractmethod
    async def delete(self, db: AsyncSession, app_id: UUID) -> bool:
        """Delete an application."""
        pass

    @abstractmethod
    async def get_all_paginated(self, db: AsyncSession, skip: int = 0, limit: int = 5) -> List[Application]:
        """Get all applications with pagination."""
        pass

    @abstractmethod
    async def count_all(self, db: AsyncSession) -> int:
        """Count all applications."""
        pass


class AbstractVersionRepository(ABC):
    """Abstract interface for Version repository."""
    
    @abstractmethod
    async def get_by_id(self, db: AsyncSession, version_id: UUID) -> Optional[Version]:
        """Get version by ID."""
        pass
    
    @abstractmethod
    async def get_by_app_id(self, db: AsyncSession, app_id: UUID) -> List[Version]:
        """Get all versions for an application."""
        pass
    
    @abstractmethod
    async def create(self, db: AsyncSession, version: Version) -> Version:
        """Create a new version."""
        pass
    
    @abstractmethod
    async def delete(self, db: AsyncSession, version_id: UUID) -> bool:
        """Delete a version."""
        pass
