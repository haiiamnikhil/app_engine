"""Version model updated for SQLAlchemy 2.0."""
from typing import TYPE_CHECKING, Optional
from uuid import UUID, uuid4

from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

# Add shared module to path
from app.database import Base
from app.mixins import TimestampMixin

if TYPE_CHECKING:
    from app.models.application import Application


class Version(Base, TimestampMixin):
    """Version model for application versions."""
    __tablename__ = 'versions'

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    version_number: Mapped[str] = mapped_column(String(32), nullable=False)
    application_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey('applications.id'), nullable=False)
    file_path: Mapped[str] = mapped_column(String(256), nullable=False)
    created_by_username: Mapped[str] = mapped_column(String(64), nullable=True)
    
    # GitHub Integration
    is_github_clone: Mapped[bool] = mapped_column(default=False, server_default='false')
    github_repo_url: Mapped[Optional[str]] = mapped_column(String(256), nullable=True)
    commit_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    
    # Relationships
    application: Mapped["Application"] = relationship("Application", back_populates="versions")

    def to_dict(self) -> dict:
        """Convert to dictionary."""
        return {
            'id': self.id,
            'version_number': self.version_number,
            'application_id': self.application_id,
            'file_path': self.file_path,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
