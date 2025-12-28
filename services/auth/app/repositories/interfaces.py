"""Repository interfaces for Dependency Inversion Principle."""
from abc import ABC, abstractmethod
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


class AbstractUserRepository(ABC):
    """
    Abstract interface for User repository.
    
    Follows Interface Segregation and Dependency Inversion principles.
    Services depend on this interface, not the concrete implementation.
    """
    
    @abstractmethod
    async def get_by_id(self, db: AsyncSession, user_id: int) -> Optional[User]:
        """Get user by ID."""
        pass
    
    @abstractmethod
    async def get_by_username(self, db: AsyncSession, username: str) -> Optional[User]:
        """Get user by username."""
        pass
    
    @abstractmethod
    async def get_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """Get user by email."""
        pass
    
    @abstractmethod
    async def create(self, db: AsyncSession, user: User) -> User:
        """Create a new user."""
        pass
    
    @abstractmethod
    async def update(self, db: AsyncSession, user: User) -> User:
        """Update an existing user."""
        pass
    
    @abstractmethod
    async def delete(self, db: AsyncSession, user_id: int) -> bool:
        """Delete a user."""
        pass
