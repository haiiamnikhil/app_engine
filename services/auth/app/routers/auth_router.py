"""Authentication router converting Flask controller to FastAPI."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_auth_service, get_current_user
from app.schemas import (
    UserRegisterRequest,
    UserLoginRequest,
    UserUpdateRequest,
    UserResponse,
    TokenResponse,
    MessageResponse
)
from app.services.auth_service import AuthService
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/register", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegisterRequest,
    db: AsyncSession = Depends(get_db),
    auth_service: AuthService = Depends(get_auth_service)
):
    """
    Register a new user.
    
    Args:
        user_data: User registration data
        db: Database session
        auth_service: Auth service instance
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If registration fails
    """
    success, message, user = await auth_service.register_user(
        db=db,
        username=user_data.username,
        email=user_data.email,
        password=user_data.password,
        role=user_data.role
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )
    
    return MessageResponse(message=message)


@router.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLoginRequest,
    db: AsyncSession = Depends(get_db),
    auth_service: AuthService = Depends(get_auth_service)
):
    """
    Authenticate user and return JWT token.
    
    Args:
        credentials: Login credentials
        db: Database session
        auth_service: Auth service instance
        
    Returns:
        JWT token and user data
        
    Raises:
        HTTPException: If authentication fails
    """
    success, token, user, error = await auth_service.authenticate_user(
        db=db,
        username=credentials.username,
        password=credentials.password
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=error,
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user)
    )


@router.get("/user", response_model=UserResponse)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user)
):
    """
    Get current authenticated user's profile.
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        User profile data
    """
    return UserResponse.model_validate(current_user)


@router.put("/user", response_model=UserResponse)
async def update_user_profile(
    update_data: UserUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service)
):
    """
    Update current authenticated user's profile.
    
    Args:
        update_data: Profile update data
        db: Database session
        current_user: Current authenticated user
        auth_service: Auth service instance
        
    Returns:
        Updated user profile
    """
    updated_user = await auth_service.update_user_profile(
        db=db,
        user=current_user,
        bio=update_data.bio,
        skills=update_data.skills
    )
    
    return UserResponse.model_validate(updated_user)
