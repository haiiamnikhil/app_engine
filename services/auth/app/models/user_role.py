"""User role enumeration."""
import enum


class UserRole(str, enum.Enum):
    """Enumeration for user roles."""
    USER = "user"
    ADMIN = "admin"
    DEVELOPER = "developer"
