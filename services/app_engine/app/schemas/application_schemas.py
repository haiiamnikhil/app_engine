"""Pydantic schemas for application-related requests and responses."""
from typing import Optional
from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict, field_validator


class ApplicationCreateRequest(BaseModel):
    """Schema for creating an application."""
    name: str = Field(..., min_length=1, max_length=64)
    description: Optional[str] = Field(None, max_length=256)
    owner_id: str = Field(..., description="UUID of the owner")
    price: float = Field(default=0.0, ge=0)
    coupon_code: Optional[str] = Field(None, max_length=32)
    type: str = Field(default="application", pattern="^(application|module)$")
    
    @field_validator('owner_id')
    @classmethod
    def validate_owner_id(cls, v: str) -> str:
        """Validate owner_id is a valid UUID string."""
        try:
            UUID(v)
            return v
        except (ValueError, AttributeError):
            raise ValueError(f"owner_id must be a valid UUID string, got: {v}")


class ApplicationUpdateRequest(BaseModel):
    """Schema for updating an application."""
    name: Optional[str] = Field(None, min_length=1, max_length=64)
    description: Optional[str] = Field(None, max_length=256)
    documentation: Optional[str] = None
    price: Optional[float] = Field(None, ge=0)
    coupon_code: Optional[str] = Field(None, max_length=32)


class ApplicationResponse(BaseModel):
    """Schema for application response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    name: str
    description: Optional[str] = None
    owner_id: UUID
    price: float = 0.0
    coupon_code: Optional[str] = None
    type: str = "application"
    created_at: datetime
    updated_at: datetime
    versions_count: int = 0
    is_shared: bool = False


class ShareApplicationRequest(BaseModel):
    """Schema for sharing an application."""
    user_email: str = Field(..., description="Email of user to share with")


class VersionCreateRequest(BaseModel):
    """Schema for creating a version."""
    version_number: str = Field(..., min_length=1, max_length=32)


class VersionResponse(BaseModel):
    """Schema for version response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    version_number: str
    application_id: UUID
    file_path: str
    created_by_username: Optional[str] = None
    is_github_clone: bool = False
    github_repo_url: Optional[str] = None
    commit_hash: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class VersionFileResponse(BaseModel):
    """Schema for version file response."""
    path: str
    size: int


class FileContentResponse(BaseModel):
    """Schema for file content response."""
    content: str
    encoding: str = "utf-8"


class EmailCreateRequest(BaseModel):
    """Schema for creating an email."""
    from_user_id: UUID
    to_email: str
    subject: str = Field(..., max_length=200)
    body: str
    folder: str = Field(default="sent")


class EmailResponse(BaseModel):
    """Schema for email response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    from_user_id: UUID
    to_email: str
    subject: str
    body: str
    folder: str
    read: bool
    starred: bool
    created_at: datetime


class EnquiryCreateRequest(BaseModel):
    """Schema for creating an enquiry."""
    name: str = Field(..., max_length=100)
    email: str
    subject: str = Field(..., max_length=200)
    message: str


class EnquiryResponse(BaseModel):
    """Schema for enquiry response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    name: str
    email: str
    subject: str
    message: str
    status: str
    created_at: datetime


class NotificationCreateRequest(BaseModel):
    """Schema for creating a notification."""
    user_id: UUID
    type: str = Field(default="info")
    title: str = Field(..., max_length=100)
    message: str = Field(..., max_length=500)


class NotificationResponse(BaseModel):
    """Schema for notification response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    user_id: UUID
    type: str
    title: str
    message: str
    read: bool
    created_at: datetime


class MessageResponse(BaseModel):
    """Schema for simple message responses."""
    message: str


class ApplicationStatsResponse(BaseModel):
    """Schema for application statistics."""
    unique_users: int
    repeating_users: int
    total_accesses: int
