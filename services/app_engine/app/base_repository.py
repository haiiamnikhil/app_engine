"""Abstract base repository implementing generic CRUD operations."""
from abc import ABC, abstractmethod
from typing import Generic, TypeVar, List, Optional, Type, Any
from sqlalchemy import select, delete, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import Base

ModelType = TypeVar("ModelType", bound=Base)


class AbstractRepository(ABC, Generic[ModelType]):
    """
    Abstract base repository following Interface Segregation Principle.
    
    This class defines the contract that all repositories must follow,
    implementing the Dependency Inversion Principle (DIP).
    """
    
    @abstractmethod
    async def get_by_id(self, db: AsyncSession, id: Any) -> Optional[ModelType]:
        """Get a single record by ID."""
        pass
    
    @abstractmethod
    async def get_all(self, db: AsyncSession, skip: int = 0, limit: int = 100) -> List[ModelType]:
        """Get all records with pagination."""
        pass
    
    @abstractmethod
    async def create(self, db: AsyncSession, obj: ModelType) -> ModelType:
        """Create a new record."""
        pass
    
    @abstractmethod
    async def update(self, db: AsyncSession, id: Any, obj_data: dict) -> Optional[ModelType]:
        """Update an existing record."""
        pass
    
    @abstractmethod
    async def delete(self, db: AsyncSession, id: Any) -> bool:
        """Delete a record by ID."""
        pass


class BaseRepository(AbstractRepository[ModelType]):
    """
    Concrete implementation of AbstractRepository.
    
    Provides generic CRUD operations for any SQLAlchemy model.
    Follows Single Responsibility Principle - only handles data access.
    """
    
    def __init__(self, model: Type[ModelType]):
        """
        Initialize repository with model class.
        
        Args:
            model: SQLAlchemy model class
        """
        self.model = model
    
    async def get_by_id(self, db: AsyncSession, id: Any) -> Optional[ModelType]:
        """
        Get a single record by ID.
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            Model instance or None if not found
        """
        result = await db.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none()
    
    async def get_all(self, db: AsyncSession, skip: int = 0, limit: int = 100) -> List[ModelType]:
        """
        Get all records with pagination.
        
        Args:
            db: Database session
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of model instances
        """
        result = await db.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return list(result.scalars().all())
    
    async def create(self, db: AsyncSession, obj: ModelType) -> ModelType:
        """
        Create a new record.
        
        Args:
            db: Database session
            obj: Model instance to create
            
        Returns:
            Created model instance with ID populated
        """
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj
    
    async def update(
        self, 
        db: AsyncSession, 
        id: Any, 
        obj_data: dict
    ) -> Optional[ModelType]:
        """
        Update an existing record.
        
        Args:
            db: Database session
            id: Record ID to update
            obj_data: Dictionary of fields to update
            
        Returns:
            Updated model instance or None if not found
        """
        stmt = (
            update(self.model)
            .where(self.model.id == id)
            .values(**obj_data)
            .returning(self.model)
        )
        result = await db.execute(stmt)
        await db.commit()
        return result.scalar_one_or_none()
    
    async def delete(self, db: AsyncSession, id: Any) -> bool:
        """
        Delete a record by ID.
        
        Args:
            db: Database session
            id: Record ID to delete
            
        Returns:
            True if deleted, False if not found
        """
        result = await db.execute(
            delete(self.model).where(self.model.id == id)
        )
        await db.commit()
        return result.rowcount > 0
    
    async def get_by_field(
        self, 
        db: AsyncSession, 
        field_name: str, 
        field_value: Any
    ) -> Optional[ModelType]:
        """
        Get a single record by any field.
        
        Args:
            db: Database session
            field_name: Name of the field to filter by
            field_value: Value to match
            
        Returns:
            Model instance or None if not found
        """
        field = getattr(self.model, field_name)
        result = await db.execute(select(self.model).where(field == field_value))
        return result.scalar_one_or_none()
    
    async def get_many_by_field(
        self, 
        db: AsyncSession, 
        field_name: str, 
        field_value: Any
    ) -> List[ModelType]:
        """
        Get multiple records by any field.
        
        Args:
            db: Database session
            field_name: Name of the field to filter by
            field_value: Value to match
            
        Returns:
            List of model instances
        """
        field = getattr(self.model, field_name)
        result = await db.execute(select(self.model).where(field == field_value))
        return list(result.scalars().all())
