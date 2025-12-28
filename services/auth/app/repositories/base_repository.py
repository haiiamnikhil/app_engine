"""Base repository interface for dependency inversion."""
from abc import ABC, abstractmethod


class IUserRepository(ABC):
    """Interface for User repository operations."""

    @abstractmethod
    def get_all(self):
        """Get all users."""
        pass

    @abstractmethod
    def get_by_id(self, user_id):
        """Get user by ID."""
        pass

    @abstractmethod
    def get_by_username(self, username):
        """Get user by username."""
        pass

    @abstractmethod
    def get_by_email(self, email):
        """Get user by email."""
        pass

    @abstractmethod
    def add(self, user):
        """Add a new user."""
        pass

    @abstractmethod
    def update(self):
        """Commit changes to existing user."""
        pass

    @abstractmethod
    def delete(self, user):
        """Delete a user."""
        pass
