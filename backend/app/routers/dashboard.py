"""Dashboard router."""
from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.models.common import (
    ApiResponse, DashboardStats, UpcomingDeadline, RecentActivity
)
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=ApiResponse[DashboardStats])
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user)
):
    """Get dashboard statistics."""
    company_id = current_user["company_id"]
    
    # Count projects
    projects = firebase_service.query_documents(
        "projects",
        filters=[("company_id", "==", company_id)]
    )
    total_projects = len(projects)
    active_projects = len([p for p in projects if p.get("status") == "ongoing"])
    
    # Count workers
    workers = firebase_service.query_documents(
        "workers",
        filters=[("company_id", "==", company_id), ("status", "==", "active")]
    )
    total_workers = len(workers)
    
    # Count contractors
    contractors = firebase_service.query_documents(
        "contractors",
        filters=[("company_id", "==", company_id), ("status", "==", "active")]
    )
    active_contractors = len(contractors)
    
    # Calculate compliance score (simplified)
    compliance_score = 85.0
    
    # Count pending compliances
    pending_compliances = 12  # Placeholder
    
    # Count upcoming deadlines
    upcoming_deadlines = 5  # Placeholder
    
    stats = DashboardStats(
        total_projects=total_projects,
        active_projects=active_projects,
        total_workers=total_workers,
        active_contractors=active_contractors,
        compliance_score=compliance_score,
        pending_compliances=pending_compliances,
        upcoming_deadlines=upcoming_deadlines
    )
    
    return ApiResponse(data=stats)


@router.get("/deadlines", response_model=ApiResponse[list[UpcomingDeadline]])
async def get_upcoming_deadlines(
    days: int = Query(30, ge=1, le=365),
    current_user: dict = Depends(get_current_user)
):
    """Get upcoming deadlines."""
    # Query compliance events with upcoming due dates
    # This is a simplified implementation
    deadlines = [
        UpcomingDeadline(
            id="1",
            title="QPR Filing - Q4 2024",
            due_date=__import__('datetime').datetime.utcnow(),
            type="rera",
            project_id="proj1",
            project_name="Sample Project",
            status="pending"
        ),
        UpcomingDeadline(
            id="2",
            title="GST Return Filing",
            due_date=__import__('datetime').datetime.utcnow(),
            type="tax",
            project_id="proj1",
            project_name="Sample Project",
            status="pending"
        )
    ]
    
    return ApiResponse(data=deadlines)


@router.get("/activity", response_model=ApiResponse[list[RecentActivity]])
async def get_recent_activity(
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get recent activity feed."""
    # Query recent activities
    # This is a simplified implementation
    activities = [
        RecentActivity(
            id="1",
            type="worker_added",
            description="New worker Rajesh Kumar added to Project Alpha",
            timestamp=__import__('datetime').datetime.utcnow(),
            user_id=current_user["id"],
            user_name=current_user["name"],
            project_id="proj1"
        ),
        RecentActivity(
            id="2",
            type="compliance_completed",
            description="BOCW registration completed for 5 workers",
            timestamp=__import__('datetime').datetime.utcnow(),
            user_id=current_user["id"],
            user_name=current_user["name"],
            project_id="proj1"
        )
    ]
    
    return ApiResponse(data=activities[:limit])


@router.get("/project-health", response_model=ApiResponse[dict])
async def get_project_health_data(
    current_user: dict = Depends(get_current_user)
):
    """Get project health data for charts."""
    # Mock data for charts
    data = {
        "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        "compliant": [12, 15, 18, 20, 22, 25],
        "at_risk": [3, 2, 3, 2, 1, 2],
        "overdue": [1, 1, 0, 1, 1, 0]
    }
    
    return ApiResponse(data=data)