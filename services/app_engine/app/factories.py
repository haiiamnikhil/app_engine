"""Factories for creating services and repositories."""
from app.repositories.application_repository import ApplicationRepository
from app.repositories.version_repository import VersionRepository
from app.services.application_service import ApplicationService


class ServiceFactory:
    """Factory for creating services."""

    @staticmethod
    def create_application_service():
        """Create an instance of ApplicationService with dependencies."""
        app_repo = ApplicationRepository()
        version_repo = VersionRepository()
        return ApplicationService(app_repo, version_repo)
