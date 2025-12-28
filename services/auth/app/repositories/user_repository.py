"""User repository implementation for data access."""
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

# Add shared module to path
from app.base_repository import BaseRepository

from app.models.user import User
from app.repositories.interfaces import AbstractUserRepository


class UserRepository(BaseRepository[User], AbstractUserRepository):
    """
    Concrete implementation of User repository.
    
    Follows Single Responsibility Principle - only handles User data access.
    Implements AbstractUserRepository interface for DIP.
    """
    
    def __init__(self):
        """Initialize with User model."""
        super().__init__(User)
    
    async def get_by_username(self, db: AsyncSession, username: str) -> Optional[User]:
        """
        Get user by username.
        
        Args:
            db: Database session
            username: Username to search for
            
        Returns:
            User instance or None
        """
        result = await db.execute(
            select(User).where(User.username == username)
        )
        return result.scalar_one_or_none()
    
    async def get_by_email(self, db: AsyncSession, email: str) -> Optional[User]:
        """
        Get user by email.
        
        Args:
            db: Database session
            email: Email to search for
            
        Returns:
            User instance or None
        """
        result = await db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def update(self, db: AsyncSession, user: User) -> User:
        """
        Update an existing user.
        
        Args:
            db: Database session
            user: User instance to update
            
        Returns:
            Updated user instance
        """
        await db.flush()
        await db.refresh(user)
        return user
