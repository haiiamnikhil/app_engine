"""Notification preference model."""
from uuid import UUID, uuid4

from sqlalchemy import Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

from app.database import Base


class NotificationPreference(Base):
    """Notification preferences."""
    __tablename__ = 'notification_preferences'

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), unique=True, nullable=False)
    email_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    push_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    app_updated: Mapped[bool] = mapped_column(Boolean, default=True)
    new_version: Mapped[bool] = mapped_column(Boolean, default=True)
    version_deleted: Mapped[bool] = mapped_column(Boolean, default=True)

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'user_id': self.user_id,
            'email_enabled': self.email_enabled,
            'push_enabled': self.push_enabled,
            'app_updated': self.app_updated,
            'new_version': self.new_version,
            'version_deleted': self.version_deleted
        }
