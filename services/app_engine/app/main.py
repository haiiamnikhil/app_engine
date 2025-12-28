"""FastAPI main application for app_engine service."""
import os

from fastapi import FastAPI
from contextlib import asynccontextmanager

from app.database import init_db, close_db



@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup/shutdown."""
    # Startup
    print("Starting app_engine service...")
    await init_db()
    print("Database initialized")
    
    # Create upload folder
    upload_folder = os.getenv("UPLOAD_FOLDER", "uploads")
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder)
    
    yield
    
    # Shutdown
    print("Shutting down app_engine service...")
    await close_db()
    print("Database connections closed")


# Create FastAPI application
app = FastAPI(
    title="App Engine Service",
    description="Microservice for application management and versioning",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
from app.routers.application_router import router as application_router
from app.routers.version_router import router as version_router
# from app.routers.activity_logs import router as activity_logs_router

app.include_router(application_router, prefix="/api/applications", tags=["applications"])
app.include_router(version_router, prefix="/api/applications", tags=["versions"])
# app.include_router(activity_logs_router, prefix="/api/activity-logs", tags=["activity-logs"])




@app.get("/health", tags=["health"])
async def detailed_health():
    """Detailed health check."""
    return {
        "status": "healthy",
        "service": "app-engine-service",
        "version": "2.0.0",
        "database": "connected"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001, reload=True)
