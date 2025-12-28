"""FastAPI dependencies for app_engine service."""
from typing import AsyncGenerator

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

# Add shared module to path
from app.database import get_db as get_db_session

from app.repositories.application_repository import ApplicationRepository
from app.repositories.version_repository import VersionRepository
from app.repositories.interfaces import AbstractApplicationRepository, AbstractVersionRepository
from app.services.application_service import ApplicationService


from app.services.activity_log_service import ActivityLogService


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Get database session dependency."""
    async for session in get_db_session():
        yield session


def get_application_repository() -> AbstractApplicationRepository:
    """Get application repository dependency."""
    return ApplicationRepository()


def get_version_repository() -> AbstractVersionRepository:
    """Get version repository dependency."""
    return VersionRepository()


def get_application_service(
    app_repo: AbstractApplicationRepository = Depends(get_application_repository),
    version_repo: AbstractVersionRepository = Depends(get_version_repository),
    db: AsyncSession = Depends(get_db)
) -> ApplicationService:
    """Get application service dependency with injected repositories."""
    activity_log_service = ActivityLogService(db)
    return ApplicationService(app_repo, version_repo, activity_log_service)
