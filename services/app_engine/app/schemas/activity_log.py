"""Activity Log schemas."""
from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ActivityLogBase(BaseModel):
    """Base Activity Log schema."""
    action: str
    details: Optional[str] = None
    status: str = "success"


class ActivityLogCreate(ActivityLogBase):
    """Activity Log creation schema."""
    user_id: UUID
    ip_address: Optional[str] = None


class ActivityLogResponse(ActivityLogBase):
    """Activity Log response schema."""
    id: UUID
    user_id: UUID
    ip_address: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
