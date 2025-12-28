"""Version router for FastAPI."""
import os
from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_application_service
from app.schemas import VersionResponse, VersionFileResponse, FileContentResponse
from app.services.application_service import ApplicationService

router = APIRouter(tags=["versions"])

# Get upload folder from environment
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")


@router.post("/{app_id}/upload", response_model=VersionResponse)
async def upload_version(
    app_id: UUID,
    files: List[UploadFile] = File(...),
    version_number: str = Form(...),
    username: Optional[str] = Form(None),
    github_url: Optional[str] = Form(None),
    is_clone: bool = Form(False),
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Upload a new version for an application.
    
    Accepts either:
    - A single ZIP file
    - Multiple source code files (will be bundled into ZIP)
    """
    try:
        version, has_docs = await app_service.upload_version(
            db=db,
            app_id=app_id,
            files=files,
            version_number=version_number,
            username=username,
            upload_folder=UPLOAD_FOLDER,
            github_url=github_url,
            is_clone=is_clone
        )
        return VersionResponse.model_validate(version)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/{app_id}/versions", response_model=list[VersionResponse])
async def get_app_versions(
    app_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get all versions for an application."""
    versions = await app_service.get_versions(db=db, app_id=app_id)
    return [VersionResponse.model_validate(v) for v in versions]


@router.delete("/{app_id}/versions/{version_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_version(
    app_id: UUID,
    version_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Delete a specific version."""
    try:
        await app_service.delete_version(db=db, app_id=app_id, version_id=version_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/{app_id}/versions/{version_id}/download")
async def download_version(
    app_id: UUID,
    version_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Download a specific version."""
    try:
        file_path = await app_service.get_version_file_path(
            db=db,
            app_id=app_id,
            version_id=version_id
        )
        
        if not os.path.exists(file_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        filename = os.path.basename(file_path)
        return FileResponse(
            path=file_path,
            filename=filename,
            media_type='application/zip'
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/{app_id}/versions/{version_id}/files", response_model=List[VersionFileResponse])
async def get_version_files(
    app_id: UUID,
    version_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get list of files in a version."""
    try:
        files = await app_service.get_version_files(
            db=db,
            app_id=app_id,
            version_id=version_id
        )
        return [VersionFileResponse.model_validate(f) for f in files]
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/{app_id}/versions/{version_id}/files/{file_path:path}", response_model=FileContentResponse)
async def get_version_file_content(
    app_id: UUID,
    version_id: UUID,
    file_path: str,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get content of a specific file in a version."""
    try:
        content = await app_service.get_version_file_content(
            db=db,
            app_id=app_id,
            version_id=version_id,
            file_path=file_path
        )
        return FileContentResponse(content=content)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )



@router.get("/{app_id}/versions/{version_id}/diff/{other_version_id}")
async def get_version_diff(
    app_id: UUID,
    version_id: UUID,
    other_version_id: UUID,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Get file differences between two versions."""
    try:
        diff = await app_service.get_version_diff(
            db=db,
            app_id=app_id,
            version_id=version_id,
            other_version_id=other_version_id
        )
        return diff
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.delete("/{app_id}/versions/{version_id}/files", status_code=status.HTTP_204_NO_CONTENT)
async def delete_version_file(
    app_id: UUID,
    version_id: UUID,
    file_path: str = Query(..., description="Path of the file to delete"),
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Delete a file from a version."""
    try:
        await app_service.delete_file_from_version(
            db=db,
            app_id=app_id,
            version_id=version_id,
            file_path=file_path
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


from pydantic import BaseModel

class MergeVersionRequest(BaseModel):
    base_version_id: UUID
    source_version_ids: List[UUID]
    new_version_number: str
    username: str

@router.post("/{app_id}/versions/merge", response_model=VersionResponse)
async def merge_versions(
    app_id: UUID,
    merge_data: MergeVersionRequest,
    db: AsyncSession = Depends(get_db),
    app_service: ApplicationService = Depends(get_application_service)
):
    """Merge two versions into a new version."""
    try:
        version = await app_service.merge_versions(
            db=db,
            app_id=app_id,
            base_version_id=merge_data.base_version_id,
            source_version_ids=merge_data.source_version_ids,
            new_version_number=merge_data.new_version_number,
            username=merge_data.username,
            upload_folder=UPLOAD_FOLDER
        )
        return VersionResponse.model_validate(version)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
