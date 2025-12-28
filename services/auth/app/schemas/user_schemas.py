"""Pydantic schemas for user-related requests and responses."""
from typing import Optional, List, Union
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserRegisterRequest(BaseModel):
    """Schema for user registration request."""
    username: str = Field(..., min_length=3, max_length=64, description="Username")
    email: EmailStr = Field(..., description="Email address")
    password: str = Field(..., min_length=6, description="Password")
    role: Optional[str] = Field(default="user", description="User role")


class UserLoginRequest(BaseModel):
    """Schema for user login request."""
    username: str = Field(..., description="Username or email")
    password: str = Field(..., description="Password")


class UserUpdateRequest(BaseModel):
    """Schema for updating user profile."""
    bio: Optional[str] = Field(None, description="User biography")
    skills: Optional[List[str]] = Field(None, description="List of user skills")


class UserResponse(BaseModel):
    """Schema for user response."""
    model_config = ConfigDict(from_attributes=True)
    
    id: Union[int, str]
    username: str
    email: str
    role: str
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime


class TokenResponse(BaseModel):
    """Schema for token response."""
    access_token: str = Field(..., description="JWT access token")
    token_type: str = Field(default="bearer", description="Token type")
    user: UserResponse


class MessageResponse(BaseModel):
    """Schema for simple message responses."""
    message: str
