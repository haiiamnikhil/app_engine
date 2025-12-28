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
    ApplicationResponse,
)


# Example 1: Success response with application data
def example_success_response():
    """Example of a successful API response with application data."""
    app_data = ApplicationResponse(
        id=1,
        name="My Application",
        description="A sample application",
        owner_id=1,
        created_at="2024-01-01T00:00:00",
        updated_at="2024-01-01T00:00:00",
        versions_count=3,
        is_shared=False
    )
    
    return ApiResponse[ApplicationResponse](
        success=True,
        message="Application retrieved successfully",
        data=app_data
    )


# Example 2: Error response
def example_error_response():
    """Example of an error API response with validation errors."""
    return ApiResponse[None](
        success=False,
        message="Validation failed",
        errors=[
            ErrorDetail(
                field="name",
                message="Application name is required",
                code="REQUIRED_FIELD"
            ),
            ErrorDetail(
                field="owner_id",
                message="Invalid owner ID",
                code="INVALID_OWNER"
            )
        ]
    )


# Example 3: Paginated response
def example_paginated_response():
    """Example of a paginated list response."""
    applications = [
        ApplicationResponse(
            id=i,
            name=f"Application {i}",
            description=f"Description for app {i}",
            owner_id=1,
            created_at="2024-01-01T00:00:00",
            updated_at="2024-01-01T00:00:00",
            versions_count=i,
            is_shared=False
        )
        for i in range(1, 11)
    ]
    
    return PaginatedResponse[ApplicationResponse](
        success=True,
        message="Applications retrieved successfully",
        data=applications,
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
        message="Application deleted successfully"
    )


# Example 5: Using in FastAPI endpoint
"""
from fastapi import APIRouter, HTTPException
from app.schemas import ApiResponse, ApplicationResponse

router = APIRouter()

@router.get("/applications/{app_id}", response_model=ApiResponse[ApplicationResponse])
async def get_application(app_id: int):
    try:
        # Your logic to fetch application
        app = get_application_from_db(app_id)
        
        return ApiResponse[ApplicationResponse](
            success=True,
            message="Application retrieved successfully",
            data=app
        )
    except Exception as e:
        return ApiResponse[None](
            success=False,
            message="Failed to retrieve application",
            errors=[ErrorDetail(message=str(e), code="DATABASE_ERROR")]
        )
"""
