"""
Example usage of the common response schemas.

This file demonstrates how to use the common response classes
in your API endpoints to ensure consistent response formats.
"""

from app.schemas import (
    ApiResponse,
    PaginatedResponse,
    ErrorDetail,
    PaginationMeta,
    UserResponse,
)


# Example 1: Success response with data
def example_success_response():
    """Example of a successful API response with user data."""
    user_data = UserResponse(
        id=1,
        username="john_doe",
        email="john@example.com",
        role="user",
        bio="Software developer",
        skills=["Python", "FastAPI"],
        created_at="2024-01-01T00:00:00",
        updated_at="2024-01-01T00:00:00"
    )
    
    return ApiResponse[UserResponse](
        success=True,
        message="User retrieved successfully",
        data=user_data
    )


# Example 2: Error response
def example_error_response():
    """Example of an error API response with validation errors."""
    return ApiResponse[None](
        success=False,
        message="Validation failed",
        errors=[
            ErrorDetail(
                field="email",
                message="Invalid email format",
                code="INVALID_EMAIL"
            ),
            ErrorDetail(
                field="password",
                message="Password must be at least 6 characters",
                code="PASSWORD_TOO_SHORT"
            )
        ]
    )


# Example 3: Paginated response
def example_paginated_response():
    """Example of a paginated list response."""
    users = [
        UserResponse(
            id=i,
            username=f"user_{i}",
            email=f"user{i}@example.com",
            role="user",
            created_at="2024-01-01T00:00:00",
            updated_at="2024-01-01T00:00:00"
        )
        for i in range(1, 11)
    ]
    
    return PaginatedResponse[UserResponse](
        success=True,
        message="Users retrieved successfully",
        data=users,
        pagination=PaginationMeta(
            page=1,
            page_size=10,
            total_items=50,
            total_pages=5,
            has_next=True,
            has_prev=False
        )
    )


# Example 4: Simple success message without data
def example_message_response():
    """Example of a simple message response."""
    return ApiResponse[None](
        success=True,
        message="Operation completed successfully"
    )


# Example 5: Using in FastAPI endpoint
"""
from fastapi import APIRouter, HTTPException
from app.schemas import ApiResponse, UserResponse

router = APIRouter()

@router.get("/users/{user_id}", response_model=ApiResponse[UserResponse])
async def get_user(user_id: int):
    try:
        # Your logic to fetch user
        user = get_user_from_db(user_id)
        
        return ApiResponse[UserResponse](
            success=True,
            message="User retrieved successfully",
            data=user
        )
    except Exception as e:
        return ApiResponse[None](
            success=False,
            message="Failed to retrieve user",
            errors=[ErrorDetail(message=str(e), code="DATABASE_ERROR")]
        )
"""
