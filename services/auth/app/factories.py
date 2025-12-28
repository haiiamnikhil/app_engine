"""Factories for creating services and repositories."""
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService


class ServiceFactory:
    """Factory for creating services."""

    @staticmethod
    def create_auth_service():
        """Create an instance of AuthService with dependencies."""
        user_repo = UserRepository()
        return AuthService(user_repo)
