"""FastAPI application for authentication service."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import init_db, close_db

from app.routers import auth_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for startup and shutdown events.
    
    Handles database initialization on startup and cleanup on shutdown.
    """
    # Startup
    print("Starting auth service...")
    await init_db()
    print("Database initialized")
    
    yield
    
    # Shutdown
    print("Shutting down auth service...")
    await close_db()
    print("Database connections closed")


# Create FastAPI application
app = FastAPI(
    title="Authentication Service",
    description="Microservice for user authentication and authorization",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)


@app.get("/", tags=["health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "auth-service",
        "version": "2.0.0"
    }


@app.get("/health", tags=["health"])
async def detailed_health():
    """Detailed health check endpoint."""
    return {
        "status": "healthy",
        "service": "auth-service",
        "version": "2.0.0",
        "database": "connected"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000, reload=True)
