"""Application router for FastAPI."""
from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_application_service
from app.schemas import (
    ApplicationCreateRequest,
    ApplicationResponse,
    ShareApplicationRequest,
    MessageResponse
)
from app.services.application_service import ApplicationService

router = APIRouter(tags=["applications"])


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def create_application(
    app_data: ApplicationCreateRequest,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Create a new application."""
    try:
        app = await app_service.create_application(
            db=db,
            name=app_data.name,
            description=app_data.description or "",
            owner_id=app_data.owner_id,
            price=app_data.price,
            coupon_code=app_data.coupon_code,
            type=app_data.type
        )
        return ApplicationResponse.model_validate(app)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


from app.schemas.pagination import PaginatedResponse

@router.get("", response_model=PaginatedResponse[ApplicationResponse])
async def get_applications(
    user_id: Optional[str] = Query(None),
    user_email: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(5, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get all applications for a user with pagination."""
    if not user_id:
        # If no user_id provided, return all applications (Marketplace view)
        return await app_service.get_all_applications_paginated(
            db=db,
            page=page,
            size=size
        )
    
    return await app_service.get_user_applications_paginated(
        db=db,
        user_id=user_id,
        user_email=user_email,
        page=page,
        size=size
    )


@router.get("/lookup/{name}", response_model=ApplicationResponse)
async def get_application_by_name(
    name: str,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get application by name."""
    application = await app_service.get_application_by_name(db, name)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return application


@router.get("/{app_id}", response_model=ApplicationResponse)
async def get_application_by_id(
    app_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get application by ID."""
    try:
        application = await app_service.get_application_by_id(db, app_id)
        return ApplicationResponse.model_validate(application)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.delete("/{app_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_application(
    app_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Delete an application."""
    try:
        await app_service.delete_application(db=db, app_id=app_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.post("/{app_id}/share", response_model=MessageResponse)
async def share_application(
    app_id: UUID,
    share_data: ShareApplicationRequest,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Share an application with another user."""
    try:
        message = await app_service.share_application(
            db=db,
            app_id=app_id,
            email=share_data.user_email
        )
        return MessageResponse(message=message)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )



from app.schemas.application_schemas import ApplicationStatsResponse

@router.get("/{app_id}/stats", response_model=ApplicationStatsResponse)
async def get_application_stats(
    app_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get application usage statistics."""
    try:
        stats = await app_service.get_application_stats(db, app_id)
        return ApplicationStatsResponse(**stats)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
