"""Authentication service for business logic (Single Responsibility Principle)."""
from typing import Tuple, Optional

from sqlalchemy.ext.asyncio import AsyncSession

# Add shared module to path

from app.models.user import User, UserRole
from app.repositories.interfaces import AbstractUserRepository
from app.utils.jwt_utils import generate_token


class AuthService:
    """
    Service layer for authentication business logic.
    
    Follows Single Responsibility Principle - only handles auth logic.
    Depends on AbstractUserRepository interface for DIP.
    """

    def __init__(self, user_repository: AbstractUserRepository):
        """
        Initialize service with repository (Dependency Injection).
        
        Args:
            user_repository: User repository implementation
        """
        self.user_repo = user_repository

    async def register_user(
        self,
        db: AsyncSession,
        username: str,
        email: str,
        password: str,
        role: Optional[str] = None
    ) -> Tuple[bool, str, Optional[User]]:
        """
        Register a new user.
        
        Args:
            db: Database session
            username: User's username
            email: User's email
            password: User's password
            role: Optional role (admin, user, developer)
            
        Returns:
            tuple: (success: bool, message: str, user: User or None)
        """
        # Validate inputs
        if not username or not email or not password:
            return False, 'Missing required fields', None

        # Check if username exists
        if await self.user_repo.get_by_username(db, username):
            return False, 'Username already exists', None

        # Check if email exists
        if await self.user_repo.get_by_email(db, email):
            return False, 'Email already exists', None

        # Create new user
        user = User(username=username, email=email)
        user.set_password(password)

        # Set role if valid
        if role and role in [r.value for r in UserRole]:
            user.role = UserRole(role)
        else:
            user.role = UserRole.USER

        # Save user
        created_user = await self.user_repo.create(db, user)
        await db.commit()

        return True, 'User registered successfully', created_user

    async def authenticate_user(
        self,
        db: AsyncSession,
        username: str,
        password: str
    ) -> Tuple[bool, Optional[str], Optional[User], Optional[str]]:
        """
        Authenticate a user and generate token.
        
        Args:
            db: Database session
            username: User's username
            password: User's password
            
        Returns:
            tuple: (success: bool, token: str or None, user: User or None,
                   error_message: str or None)
        """
        user = await self.user_repo.get_by_username(db, username)

        if not user or not user.check_password(password):
            return False, None, None, 'Invalid credentials'

        token = generate_token(user.id, user.role.value)
        user.id = user.id.hex
        return True, token, user, None

    async def update_user_profile(
        self,
        db: AsyncSession,
        user: User,
        bio: Optional[str] = None,
        skills: Optional[list] = None
    ) -> User:
        """
        Update user profile information.
        
        Args:
            db: Database session
            user: User object to update
            bio: Optional bio text
            skills: Optional skills list
            
        Returns:
            User: Updated user object
        """
        if bio is not None:
            user.bio = bio
        if skills is not None:
            user.skills = skills

        updated_user = await self.user_repo.update(db, user)
        await db.commit()
        return updated_user
