"""Routers package initialization."""
from app.routers.application_router import router as application_router
from app.routers.version_router import router as version_router

__all__ = ["application_router", "version_router"]
