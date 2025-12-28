"""Common Pydantic schemas for standardized API responses."""
from typing import Optional, List, Generic, TypeVar
from datetime import datetime
from pydantic import BaseModel, Field


# Generic type variable for data payload
T = TypeVar('T')


class ErrorDetail(BaseModel):
    """Schema for error details."""
    field: Optional[str] = Field(None, description="Field that caused the error")
    message: str = Field(..., description="Error message")
    code: Optional[str] = Field(None, description="Error code")


class ApiResponse(BaseModel, Generic[T]):
    """Generic API response wrapper for consistent response format.
    
    This class provides a standardized structure for all API responses,
    including success/error status, data payload, and error information.
    
    Examples:
        Success response:
        ```python
        ApiResponse[UserResponse](
            success=True,
            message="User created successfully",
            data=user_data
        )
        ```
        
        Error response:
        ```python
        ApiResponse[None](
            success=False,
            message="Validation failed",
            errors=[ErrorDetail(field="email", message="Invalid email format")]
        )
        ```
    """
    success: bool = Field(..., description="Indicates if the request was successful")
    message: str = Field(..., description="Human-readable message")
    data: Optional[T] = Field(None, description="Response data payload")
    errors: Optional[List[ErrorDetail]] = Field(
        None, 
        description="List of errors if request failed"
    )
    timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="Response timestamp in UTC"
    )


class PaginationMeta(BaseModel):
    """Schema for pagination metadata."""
    page: int = Field(..., ge=1, description="Current page number")
    page_size: int = Field(..., ge=1, le=100, description="Items per page")
    total_items: int = Field(..., ge=0, description="Total number of items")
    total_pages: int = Field(..., ge=0, description="Total number of pages")
    has_next: bool = Field(..., description="Whether there is a next page")
    has_prev: bool = Field(..., description="Whether there is a previous page")


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response for list endpoints.
    
    This class extends ApiResponse to include pagination metadata
    for endpoints that return lists of items.
    
    Example:
        ```python
        PaginatedResponse[UserResponse](
            success=True,
            message="Users retrieved successfully",
            data=[user1, user2, user3],
            pagination=PaginationMeta(
                page=1,
                page_size=10,
                total_items=50,
                total_pages=5,
                has_next=True,
                has_prev=False
            )
        )
        ```
    """
    success: bool = Field(..., description="Indicates if the request was successful")
    message: str = Field(..., description="Human-readable message")
    data: Optional[List[T]] = Field(None, description="List of items")
    pagination: Optional[PaginationMeta] = Field(
        None,
        description="Pagination metadata"
    )
    errors: Optional[List[ErrorDetail]] = Field(
        None,
        description="List of errors if request failed"
    )
    timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="Response timestamp in UTC"
    )
