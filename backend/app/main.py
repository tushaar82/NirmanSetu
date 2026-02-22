"""Main FastAPI application for NirmanSetu."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import (
    auth_router,
    projects_router,
    workers_router,
    contractors_router,
    rera_router,
    compliance_router,
    financial_router,
    documents_router,
    dashboard_router,
    ai_router,
    attendance_router,
    dpr_router,
    labour_welfare_router,
    payments_router,
    cost_control_router,
    approval_matrix_router,
    tax_exposure_router,
    dpdp_router,
    project_health_router,
    rera_tools_router,
    bocw_router,
    clra_router,
)


def create_application() -> FastAPI:
    """Application factory."""
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="NirmanSetu - Construction Compliance Management Platform API",
        docs_url="/docs",
        redoc_url="/redoc",
    )
    
    # CORS middleware
    origins = settings.ALLOWED_ORIGINS.split(",")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Include routers
    app.include_router(auth_router, prefix="/api/v1")
    app.include_router(projects_router, prefix="/api/v1")
    app.include_router(workers_router, prefix="/api/v1")
    app.include_router(contractors_router, prefix="/api/v1")
    app.include_router(rera_router, prefix="/api/v1")
    app.include_router(compliance_router, prefix="/api/v1")
    app.include_router(financial_router, prefix="/api/v1")
    app.include_router(documents_router, prefix="/api/v1")
    app.include_router(dashboard_router, prefix="/api/v1")
    app.include_router(ai_router, prefix="/api/v1")
    app.include_router(attendance_router, prefix="/api/v1")
    app.include_router(dpr_router, prefix="/api/v1")
    app.include_router(labour_welfare_router, prefix="/api/v1")
    app.include_router(payments_router, prefix="/api/v1")
    app.include_router(cost_control_router, prefix="/api/v1")
    app.include_router(approval_matrix_router, prefix="/api/v1")
    app.include_router(tax_exposure_router, prefix="/api/v1")
    app.include_router(dpdp_router, prefix="/api/v1")
    app.include_router(project_health_router, prefix="/api/v1")
    app.include_router(rera_tools_router, prefix="/api/v1")
    app.include_router(bocw_router, prefix="/api/v1")
    app.include_router(clra_router, prefix="/api/v1")

    return app


app = create_application()


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )