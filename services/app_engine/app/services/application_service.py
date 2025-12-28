"""Application service for business logic."""
import os
import zipfile
import aiofiles
import aiofiles.os
import stat
from typing import List, Optional, Tuple
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import UploadFile

from app.models.application import Application
from app.models.version import Version
from app.repositories.interfaces import AbstractApplicationRepository, AbstractVersionRepository


class ApplicationService:
    """Service for application management business logic."""
    
    def __init__(
        self,
        app_repo: AbstractApplicationRepository,
        version_repo: AbstractVersionRepository,
        activity_log_service
    ):
        """Initialize service with repositories."""
        self.app_repo = app_repo
        self.version_repo = version_repo
        self.activity_log_service = activity_log_service
    
    async def get_user_applications(
        self,
        db: AsyncSession,
        user_id: str,
        user_email: Optional[str] = None
    ) -> List[dict]:
        """Get all applications for a user including shared ones."""
        # Convert string UUID to UUID object
        user_uuid = UUID(user_id)
        # Get owned applications
        owned_apps = await self.app_repo.get_by_owner(db, user_uuid)
        result = [app.to_dict() for app in owned_apps]
        
        # Get shared applications if email provided
        if user_email:
            shared_apps = await self.app_repo.get_shared_with_user(db, user_email)
            for app in shared_apps:
                app_dict = app.to_dict()
                app_dict['is_shared'] = True
                result.append(app_dict)
        
        return result

    async def get_user_applications_paginated(
        self,
        db: AsyncSession,
        user_id: str,
        page: int = 1,
        size: int = 5,
        user_email: Optional[str] = None
    ) -> dict:
        """Get applications for a user with pagination."""
        user_uuid = UUID(user_id)
        skip = (page - 1) * size
        
        # Get owned applications
        owned_apps = await self.app_repo.get_by_owner_paginated(db, user_uuid, skip, size)
        total_owned = await self.app_repo.count_by_owner(db, user_uuid)
        
        result = [app.to_dict() for app in owned_apps]
        
        # TODO: Implement pagination for shared apps properly
        # For now, we'll just append them if we're on the first page and there's space
        # This is a simplification - ideally shared apps should be part of the main query or separate
        if user_email and len(result) < size:
            shared_apps = await self.app_repo.get_shared_with_user(db, user_email)
            for app in shared_apps:
                if len(result) >= size:
                    break
                app_dict = app.to_dict()
                app_dict['is_shared'] = True
                result.append(app_dict)
                # Note: Total count logic gets complicated with mixed sources
        
        
        total_pages = (total_owned + size - 1) // size
        
        return {
            "items": result,
            "total": total_owned,
            "page": page,
            "size": size,
            "pages": total_pages
        }

    async def get_all_applications_paginated(
        self,
        db: AsyncSession,
        page: int = 1,
        size: int = 5
    ) -> dict:
        """Get all applications with pagination."""
        skip = (page - 1) * size
        
        apps = await self.app_repo.get_all_paginated(db, skip, size)
        total = await self.app_repo.count_all(db)
        
        result = [app.to_dict() for app in apps]
        
        total_pages = (total + size - 1) // size
        
        return {
            "items": result,
            "total": total,
            "page": page,
            "size": size,
            "pages": total_pages
        }

    async def get_application_by_name(self, db: AsyncSession, name: str) -> Optional[dict]:
        """Get application by name."""
        application = await self.app_repo.get_by_name(db, name)
        if not application:
            return None
        return application.to_dict()

    async def get_application_by_id(self, db: AsyncSession, app_id: UUID) -> dict:
        """Get application by ID."""
        from sqlalchemy import select
        from sqlalchemy.orm import selectinload
        
        result = await db.execute(
            select(Application)
            .where(Application.id == app_id)
            .options(selectinload(Application.versions))
        )
        application = result.scalar_one_or_none()
        if not application:
            raise ValueError(f"Application with ID {app_id} not found")
        return application.to_dict()
    
    async def create_application(
        self,
        db: AsyncSession,
        name: str,
        description: str,
        owner_id: str,
        price: float = 0.0,
        coupon_code: str = None,
        type: str = "application"
    ) -> Application:
        existing = await self.app_repo.get_by_name(db, name)
        if existing:
            raise ValueError("Application name already exists")
        
        # Convert string UUID to UUID object
        owner_uuid = UUID(owner_id)
        
        app = Application(
            name=name,
            description=description,
            owner_id=owner_uuid,
            price=price,
            coupon_code=coupon_code,
            type=type
        )
        created_app = await self.app_repo.create(db, app)
        
        # Log activity
        await self.activity_log_service.log_activity(
            user_id=owner_uuid,
            action="Application Created",
            details=f"Created application: {name}",
            status="success"
        )
        
        await db.commit()
        return created_app
    
    async def share_application(
        self,
        db: AsyncSession,
        app_id: UUID,
        email: str
    ) -> str:
        """Share an application with another user."""
        # Check if already shared
        if await self.app_repo.check_share_exists(db, app_id, email):
            return "Already shared"
        
        await self.app_repo.add_share(db, app_id, email)
        await db.commit()
        return "Shared successfully"
    
    async def delete_application(
        self,
        db: AsyncSession,
        app_id: UUID,
        user_id: str = None
    ) -> None:
        """Delete an application and all its versions."""
        app = await self.app_repo.get_by_id(db, app_id)
        if not app:
            raise ValueError("Application not found")
        
        # Delete version files
        versions = await self.version_repo.get_by_app_id(db, app_id)
        for version in versions:
            if await aiofiles.os.path.exists(version.file_path):
                await aiofiles.os.remove(version.file_path)
            await self.version_repo.delete(db, version.id)
        
        # Delete application
        await self.app_repo.delete(db, app_id)
        
        # Log activity if user_id provided
        if user_id:
            await self.activity_log_service.log_activity(
                user_id=UUID(user_id),
                action="Application Deleted",
                details=f"Deleted application: {app.name}",
                status="warning"
            )
            
        await db.commit()

    @staticmethod
    async def readonly_handler(func, path, execinfo):
        os.chmod(path, stat.S_IWRITE)
        func(path)

    
    async def upload_version(
        self,
        db: AsyncSession,
        app_id: UUID,
        files: List[UploadFile],
        version_number: str,
        username: str,
        upload_folder: str,
        github_url: str = None,
        is_clone: bool = False
    ) -> Tuple[Version, bool]:
        """Upload a new version for an application.
        
        Accepts either:
        - A single ZIP file
        - Multiple source files
        - A GitHub URL (will be cloned)
        """
        app = await self.app_repo.get_by_id(db, app_id)
        if not app:
            raise ValueError("Application not found")
        
        # Blocked extensions and files
        blocked_exts = {
            '.exe', '.dll', '.so', '.bin', '.db', '.sqlite', '.env'
        }
        blocked_files = {'.env', 'config.py', 'secrets.py'} # Add more as needed

        
        # Determine if we have a single ZIP or need to create one
        single_zip = len(files) == 1 and files[0].filename.lower().endswith('.zip')
        
        filename = f"{app.name}_{version_number}.zip"
        file_path = os.path.join(upload_folder, filename)
        
        if is_clone and github_url:
            # Handle GitHub Clone
            import shutil
            import tempfile
            from git import Repo
            
            with tempfile.TemporaryDirectory(dir=os.getcwd()) as temp_dir:
                try:
                    Repo.clone_from(github_url, temp_dir)
                    
                    # Remove .git directory
                    git_dir = os.path.join(temp_dir, '.git')
                    if os.path.exists(git_dir):
                        shutil.rmtree(git_dir, onerror=self.readonly_handler)
                        
                    # Create ZIP from cloned repo
                    with zipfile.ZipFile(file_path, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                        for root, dirs, files_in_dir in os.walk(temp_dir):
                            for file in files_in_dir:
                                # Check blocked files
                                if file in blocked_files or os.path.splitext(file)[1].lower() in blocked_exts:
                                    continue
                                    
                                file_full_path = os.path.join(root, file)
                                arcname = os.path.relpath(file_full_path, temp_dir)
                                zip_file.write(file_full_path, arcname)
                except Exception as e:
                    raise ValueError(f"Failed to clone repository: {str(e)}")
                    
        elif single_zip:
            # Single ZIP file - save directly
            file = files[0]
            # We rename it to standard format
            
            # Write file asynchronously
            async with aiofiles.open(file_path, 'wb') as out_file:
                content = await file.read()
                await out_file.write(content)
        else:
            # Multiple files or single source file - create ZIP
            
            # Create ZIP file with uploaded files
            with zipfile.ZipFile(file_path, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                for uploaded_file in files:
                    # Read file content
                    content = await uploaded_file.read()
                    
                    # Check for blocked extensions and files
                    ext = os.path.splitext(uploaded_file.filename)[1].lower()
                    if ext in blocked_exts or uploaded_file.filename in blocked_files:
                        # Clean up and raise error
                        try:
                            os.remove(file_path)
                        except:
                            pass
                        raise ValueError(f"File {uploaded_file.filename} is not allowed")
                    
                    # Add to ZIP
                    zip_file.writestr(uploaded_file.filename, content)
        
        # Check for documentation in zip and validate contents
        has_docs = False
        try:
            with zipfile.ZipFile(file_path, 'r') as zip_ref:
                for zip_info in zip_ref.infolist():
                    if zip_info.is_dir():
                        continue
                    
                    ext = os.path.splitext(zip_info.filename)[1].lower()
                    if ext in blocked_exts:
                        await aiofiles.os.remove(file_path)
                        raise ValueError(f"File {zip_info.filename} is not allowed")
                    
                    if 'readme.md' in zip_info.filename.lower() or 'docs/' in zip_info.filename.lower():
                        has_docs = True
        except zipfile.BadZipFile:
            await aiofiles.os.remove(file_path)
            raise ValueError("Invalid zip file")
        
        # Create version record
        version = Version(
            version_number=version_number,
            application_id=app_id,
            file_path=file_path,
            created_by_username=username,
            is_github_clone=is_clone,
            github_repo_url=github_url if is_clone else None
        )
        created_version = await self.version_repo.create(db, version)
        
        # Log activity
        await self.activity_log_service.log_activity(
            user_id=app.owner_id,
            action="Version Uploaded",
            details=f"Uploaded version {version_number} for {app.name}",
            status="success"
        )
        
        await db.commit()
        
        return created_version, has_docs
    
    async def get_versions(
        self,
        db: AsyncSession,
        app_id: UUID
    ) -> List[Version]:
        """Get all versions for an application."""
        return await self.version_repo.get_by_app_id(db, app_id)
    
    async def delete_version(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID
    ) -> None:
        """Delete a specific version."""
        version = await self.version_repo.get_by_app_and_version(db, app_id, version_id)
        if not version:
            raise ValueError("Version not found")
        
        # Delete file
        if await aiofiles.os.path.exists(version.file_path):
            await aiofiles.os.remove(version.file_path)
        
        await self.version_repo.delete(db, version_id)
        await db.commit()
    
    async def get_version_file_path(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID
    ) -> str:
        """Get the file path for a version."""
        version = await self.version_repo.get_by_app_and_version(db, app_id, version_id)
        if not version:
            raise ValueError("Version not found")
        return version.file_path

    async def get_version_files(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID
    ) -> List[dict]:
        """Get list of files in a version."""
        version = await self.version_repo.get_by_app_and_version(db, app_id, version_id)
        if not version:
            raise ValueError("Version not found")
        
        if not await aiofiles.os.path.exists(version.file_path):
            raise ValueError("Version file not found")
            
        files = []
        try:
            with zipfile.ZipFile(version.file_path, 'r') as zip_ref:
                for zip_info in zip_ref.infolist():
                    if not zip_info.is_dir():
                        files.append({
                            "path": zip_info.filename,
                            "size": zip_info.file_size
                        })
        except zipfile.BadZipFile:
            raise ValueError("Invalid zip file")
            
        return files

    async def get_version_file_content(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID,
        file_path: str
    ) -> str:
        """Get content of a specific file in a version."""
        version = await self.version_repo.get_by_app_and_version(db, app_id, version_id)
        if not version:
            raise ValueError("Version not found")
        
        if not await aiofiles.os.path.exists(version.file_path):
            raise ValueError("Version file not found")
            
        try:
            with zipfile.ZipFile(version.file_path, 'r') as zip_ref:
                try:
                    with zip_ref.open(file_path) as file:
                        content = file.read()
                        # Try to decode as UTF-8
                        try:
                            return content.decode('utf-8')
                        except UnicodeDecodeError:
                            # If binary, return generic message or base64?
                            # For now, let's assume text files for code viewer
                            raise ValueError("File is not a text file")
                except KeyError:
                    raise ValueError(f"File {file_path} not found in version")
        except zipfile.BadZipFile:
            raise ValueError("Invalid zip file")

    async def get_application_stats(
        self,
        db: AsyncSession,
        app_id: UUID
    ) -> dict:
        """Get usage statistics for an application."""
        from sqlalchemy import select, func
        from app.models.analytics import ApplicationAccess
        
        # Unique users count
        unique_query = select(func.count(func.distinct(ApplicationAccess.user_id))).where(
            ApplicationAccess.application_id == app_id
        )
        unique_result = await db.execute(unique_query)
        unique_users = unique_result.scalar() or 0
        
        # Total accesses
        total_query = select(func.count(ApplicationAccess.id)).where(
            ApplicationAccess.application_id == app_id
        )
        total_result = await db.execute(total_query)
        total_accesses = total_result.scalar() or 0
        
        # Repeating users (users with > 1 access)
        repeating_subquery = select(ApplicationAccess.user_id).where(
            ApplicationAccess.application_id == app_id
        ).group_by(ApplicationAccess.user_id).having(func.count(ApplicationAccess.id) > 1)
        
        repeating_query = select(func.count()).select_from(repeating_subquery.subquery())
        repeating_result = await db.execute(repeating_query)
        repeating_users = repeating_result.scalar() or 0
        
        return {
            "unique_users": unique_users,
            "repeating_users": repeating_users,
            "total_accesses": total_accesses
        }

    async def get_version_diff(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID,
        other_version_id: UUID
    ) -> dict:
        """Get file differences between two versions."""
        v1_files = await self.get_version_files(db, app_id, version_id)
        v2_files = await self.get_version_files(db, app_id, other_version_id)
        
        v1_map = {f['path']: f['size'] for f in v1_files}
        v2_map = {f['path']: f['size'] for f in v2_files}
        
        added = []
        removed = []
        modified = []
        
        all_files = set(v1_map.keys()) | set(v2_map.keys())
        
        for file in all_files:
            in_v1 = file in v1_map
            in_v2 = file in v2_map
            
            if in_v1 and not in_v2:
                removed.append(file)
            elif not in_v1 and in_v2:
                added.append(file)
            elif in_v1 and in_v2:
                if v1_map[file] != v2_map[file]:
                    modified.append(file)
                    
        return {
            "added": added,
            "removed": removed,
            "modified": modified
        }

    async def delete_file_from_version(
        self,
        db: AsyncSession,
        app_id: UUID,
        version_id: UUID,
        file_path: str
    ) -> None:
        """Delete a file from a version."""
        version = await self.version_repo.get_by_app_and_version(db, app_id, version_id)
        if not version:
            raise ValueError("Version not found")
        
        if not await aiofiles.os.path.exists(version.file_path):
            raise ValueError("Version file not found")
            
        import tempfile
        import shutil
        
        # Create temp directory
        with tempfile.TemporaryDirectory() as temp_dir:
            # Extract zip
            try:
                with zipfile.ZipFile(version.file_path, 'r') as zip_ref:
                    zip_ref.extractall(temp_dir)
            except zipfile.BadZipFile:
                raise ValueError("Invalid zip file")
            
            # Remove file
            full_path = os.path.join(temp_dir, file_path)
            if not os.path.exists(full_path):
                raise ValueError(f"File {file_path} not found in version")
            
            if os.path.isdir(full_path):
                shutil.rmtree(full_path)
            else:
                os.remove(full_path)
            
            # Re-zip
            with zipfile.ZipFile(version.file_path, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                for root, dirs, files in os.walk(temp_dir):
                    for file in files:
                        file_full_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_full_path, temp_dir)
                        zip_file.write(file_full_path, arcname)
                        
        # Update version updated_at? (Handled by DB usually, but maybe explicit update needed)
        
    async def merge_versions(
        self,
        db: AsyncSession,
        app_id: UUID,
        base_version_id: UUID,
        source_version_ids: List[UUID],
        new_version_number: str,
        username: str,
        upload_folder: str
    ) -> Version:
        """Merge multiple versions into a new version."""
        app = await self.app_repo.get_by_id(db, app_id)
        if not app:
            raise ValueError("Application not found")
            
        base_version = await self.version_repo.get_by_app_and_version(db, app_id, base_version_id)
        if not base_version:
            raise ValueError("Base version not found")
            
        if not await aiofiles.os.path.exists(base_version.file_path):
            raise ValueError("Base version file not found")

        # Validate all source versions exist
        source_versions = []
        for sv_id in source_version_ids:
            sv = await self.version_repo.get_by_app_and_version(db, app_id, sv_id)
            if not sv:
                raise ValueError(f"Source version {sv_id} not found")
            if not await aiofiles.os.path.exists(sv.file_path):
                raise ValueError(f"Source version file for {sv.version_number} not found")
            source_versions.append(sv)
            
        import tempfile
        import shutil
        
        filename = f"{app.name}_{new_version_number}.zip"
        new_file_path = os.path.join(upload_folder, filename)
        
        with tempfile.TemporaryDirectory() as temp_dir:
            # Extract base version first
            try:
                with zipfile.ZipFile(base_version.file_path, 'r') as zip_ref:
                    zip_ref.extractall(temp_dir)
            except zipfile.BadZipFile:
                raise ValueError("Invalid base version zip file")
                
            # Extract source versions sequentially (later ones overwrite earlier ones)
            for sv in source_versions:
                try:
                    with zipfile.ZipFile(sv.file_path, 'r') as zip_ref:
                        zip_ref.extractall(temp_dir)
                except zipfile.BadZipFile:
                    raise ValueError(f"Invalid source version zip file: {sv.version_number}")
                
            # Create new zip
            with zipfile.ZipFile(new_file_path, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                for root, dirs, files in os.walk(temp_dir):
                    for file in files:
                        file_full_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_full_path, temp_dir)
                        zip_file.write(file_full_path, arcname)
                        
        # Create new version record
        new_version = Version(
            version_number=new_version_number,
            application_id=app_id,
            file_path=new_file_path,
            created_by_username=username,
            is_github_clone=False # Merged versions are treated as standard uploads
        )
        created_version = await self.version_repo.create(db, new_version)
        
        # Log activity
        source_numbers = ", ".join([sv.version_number for sv in source_versions])
        await self.activity_log_service.log_activity(
            user_id=app.owner_id,
            action="Version Merged",
            details=f"Merged versions [{source_numbers}] into {base_version.version_number} to create {new_version_number}",
            status="success"
        )
        
        await db.commit()
        return created_version
