"""Projects router."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query

from app.models.common import ApiResponse, PaginatedResponse
from app.models.project import (
    Project, ProjectCreateRequest, ProjectUpdateRequest, 
    ProjectFilters, ComplianceSummary
)
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.get("", response_model=ApiResponse[PaginatedResponse[Project]])
async def get_projects(
    status: Optional[str] = None,
    project_type: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all projects for the current company."""
    filters = [("company_id", "==", current_user["company_id"])]
    
    if status:
        filters.append(("status", "==", status))
    if project_type:
        filters.append(("project_type", "==", project_type))
    
    # Get all projects first (Firestore doesn't support full-text search)
    all_projects = firebase_service.query_documents(
        "projects",
        filters=filters,
        order_by="created_at"
    )
    
    # Apply search filter in memory
    if search:
        search_lower = search.lower()
        all_projects = [
            p for p in all_projects 
            if search_lower in p.get("name", "").lower() or
               search_lower in p.get("rera_project_id", "").lower()
        ]
    
    # Pagination
    total = len(all_projects)
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    paginated_projects = all_projects[start_idx:end_idx]
    
    return ApiResponse(
        data=PaginatedResponse(
            items=[Project(**p) for p in paginated_projects],
            total=total,
            page=page,
            per_page=per_page,
            total_pages=(total + per_page - 1) // per_page
        )
    )


@router.get("/{project_id}", response_model=ApiResponse[Project])
async def get_project(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project by ID."""
    project = firebase_service.get_document("projects", project_id)
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check company access
    if project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ApiResponse(data=Project(**project))


@router.post("", response_model=ApiResponse[Project])
async def create_project(
    data: ProjectCreateRequest,
    current_user: dict = Depends(require_admin)
):
    """Create a new project."""
    project_data = data.model_dump()
    project_data["company_id"] = current_user["company_id"]
    project_data["created_by"] = current_user["id"]
    project_data["status"] = "planning"
    project_data["compliance_score"] = None
    
    project_id = firebase_service.create_document("projects", project_data)
    
    # Get created project
    created_project = firebase_service.get_document("projects", project_id)
    
    return ApiResponse(
        data=Project(**created_project),
        message="Project created successfully"
    )


@router.patch("/{project_id}", response_model=ApiResponse[Project])
async def update_project(
    project_id: str,
    data: ProjectUpdateRequest,
    current_user: dict = Depends(require_admin)
):
    """Update a project."""
    project = firebase_service.get_document("projects", project_id)
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    firebase_service.update_document("projects", project_id, update_data)
    
    updated_project = firebase_service.get_document("projects", project_id)
    
    return ApiResponse(
        data=Project(**updated_project),
        message="Project updated successfully"
    )


@router.delete("/{project_id}", response_model=ApiResponse[None])
async def delete_project(
    project_id: str,
    current_user: dict = Depends(require_admin)
):
    """Delete a project (soft delete)."""
    project = firebase_service.get_document("projects", project_id)
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Soft delete by updating status
    firebase_service.update_document(
        "projects", 
        project_id, 
        {"status": "cancelled", "is_deleted": True}
    )
    
    return ApiResponse(data=None, message="Project deleted successfully")


@router.get("/{project_id}/compliance-summary", response_model=ApiResponse[ComplianceSummary])
async def get_compliance_summary(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project compliance summary."""
    project = firebase_service.get_document("projects", project_id)
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Calculate compliance scores from related data
    # This is a simplified version - in production, you'd calculate from actual data
    summary = ComplianceSummary(
        overall_score=85.0,
        rera_score=90.0,
        labour_score=80.0,
        financial_score=85.0,
        ehs_score=85.0,
        status="compliant"
    )
    
    return ApiResponse(data=summary)