"""Application model updated for SQLAlchemy 2.0."""
from typing import Optional, List
from uuid import UUID, uuid4

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

# Add shared module to path
from app.database import Base
from app.mixins import TimestampMixin


class Application(Base, TimestampMixin):
    """Application model for storing application metadata."""
    __tablename__ = 'applications'

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4, index=True)
    name: Mapped[str] = mapped_column(String(64), index=True, unique=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(256), nullable=True)
    documentation: Mapped[str] = mapped_column(Text, default='')
    owner_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), nullable=False)
    
    # Marketplace fields
    price: Mapped[float] = mapped_column(default=0.0, server_default='0.0')
    coupon_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    type: Mapped[str] = mapped_column(String(32), default='application', server_default='application')  # 'application' or 'module'
    
    # Relationships
    versions: Mapped[List["Version"]] = relationship("Version", back_populates="application", cascade="all, delete-orphan")
    shared_with: Mapped[List["SharedApplication"]] = relationship("SharedApplication", back_populates="application", cascade="all, delete-orphan")

    def to_dict(self) -> dict:
        """Convert to dictionary."""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'owner_id': self.owner_id,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'versions_count': len(self.versions) if self.versions else 0,
            'is_shared': False
        }
