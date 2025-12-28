"""Email model for SQLAlchemy 2.0."""
from uuid import UUID, uuid4

from sqlalchemy import String, Text, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

from app.database import Base
from app.mixins import TimestampMixin


class Email(Base, TimestampMixin):
    """Email model for internal messaging."""
    __tablename__ = 'emails'

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    from_user_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), nullable=False)
    to_email: Mapped[str] = mapped_column(String(120), nullable=False)
    subject: Mapped[str] = mapped_column(String(200), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    folder: Mapped[str] = mapped_column(String(20), default='sent')
    read: Mapped[bool] = mapped_column(Boolean, default=False)
    starred: Mapped[bool] = mapped_column(Boolean, default=False)

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'from_user_id': self.from_user_id,
            'to_email': self.to_email,
            'subject': self.subject,
            'body': self.body,
            'folder': self.folder,
            'read': self.read,
            'starred': self.starred,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
