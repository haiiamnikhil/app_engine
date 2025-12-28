"""Shared Application model for SQLAlchemy 2.0."""
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

# Add shared module to path
from app.database import Base

if TYPE_CHECKING:
    from app.models.application import Application


class SharedApplication(Base):
    """Model for sharing applications with users."""
    __tablename__ = 'shared_applications'

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    application_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey('applications.id'), nullable=False)
    user_email: Mapped[str] = mapped_column(String(120), nullable=False)
    
    # Relationships
    application: Mapped["Application"] = relationship("Application", back_populates="shared_with")
