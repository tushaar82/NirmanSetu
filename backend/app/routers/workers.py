"""Workers router."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File

from app.models.common import ApiResponse, PaginatedResponse
from app.models.worker import (
    Worker, WorkerCreateRequest, WorkerUpdateRequest,
    WorkerFilters, HealthCheckup, BocwDaysResponse, BulkImportResponse
)
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/workers", tags=["Workers"])


@router.get("", response_model=ApiResponse[PaginatedResponse[Worker]])
async def get_workers(
    project_id: Optional[str] = None,
    contractor_id: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all workers for company."""
    filters = [("company_id", "==", current_user["company_id"])]
    
    if project_id:
        filters.append(("project_id", "==", project_id))
    if contractor_id:
        filters.append(("contractor_id", "==", contractor_id))
    if status:
        filters.append(("status", "==", status))
    if category:
        filters.append(("category", "==", category))
    
    all_workers = firebase_service.query_documents(
        "workers",
        filters=filters,
        order_by="created_at"
    )
    
    # Apply search filter
    if search:
        search_lower = search.lower()
        all_workers = [
            w for w in all_workers
            if search_lower in w.get("name", "").lower() or
               search_lower in w.get("designation", "").lower()
        ]
    
    # Pagination
    total = len(all_workers)
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    paginated_workers = all_workers[start_idx:end_idx]
    
    return ApiResponse(
        data=PaginatedResponse(
            items=[Worker(**w) for w in paginated_workers],
            total=total,
            page=page,
            per_page=per_page,
            total_pages=(total + per_page - 1) // per_page
        )
    )


@router.get("/{worker_id}", response_model=ApiResponse[Worker])
async def get_worker(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get worker by ID."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    if worker["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ApiResponse(data=Worker(**worker))


@router.post("", response_model=ApiResponse[Worker])
async def create_worker(
    data: WorkerCreateRequest,
    current_user: dict = Depends(require_admin)
):
    """Create a new worker."""
    worker_data = data.model_dump()
    worker_data["company_id"] = current_user["company_id"]
    worker_data["status"] = "active"
    
    worker_id = firebase_service.create_document("workers", worker_data)
    created_worker = firebase_service.get_document("workers", worker_id)
    
    return ApiResponse(
        data=Worker(**created_worker),
        message="Worker created successfully"
    )


@router.patch("/{worker_id}", response_model=ApiResponse[Worker])
async def update_worker(
    worker_id: str,
    data: WorkerUpdateRequest,
    current_user: dict = Depends(require_admin)
):
    """Update a worker."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    if worker["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    firebase_service.update_document("workers", worker_id, update_data)
    
    updated_worker = firebase_service.get_document("workers", worker_id)
    return ApiResponse(
        data=Worker(**updated_worker),
        message="Worker updated successfully"
    )


@router.delete("/{worker_id}", response_model=ApiResponse[None])
async def delete_worker(
    worker_id: str,
    current_user: dict = Depends(require_admin)
):
    """Delete a worker."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    if worker["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    firebase_service.update_document(
        "workers",
        worker_id,
        {"status": "inactive", "date_of_leaving": __import__('datetime').datetime.utcnow().isoformat()}
    )
    
    return ApiResponse(data=None, message="Worker deleted successfully")


@router.post("/bulk-import", response_model=ApiResponse[BulkImportResponse])
async def bulk_import_workers(
    file: UploadFile = File(...),
    project_id: str = Query(...),
    current_user: dict = Depends(require_admin)
):
    """Bulk import workers from CSV."""
    # TODO: Implement CSV parsing and bulk import
    return ApiResponse(
        data=BulkImportResponse(
            total_rows=0,
            successful=0,
            failed=0,
            errors=[]
        ),
        message="Bulk import feature coming soon"
    )


@router.get("/{worker_id}/bocw-days", response_model=ApiResponse[BocwDaysResponse])
async def get_bocw_days(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get BOCW days count for worker."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    # Calculate days worked (simplified)
    # In production, calculate from attendance records
    days = 90  # Placeholder
    eligible = days >= 90
    
    return ApiResponse(data=BocwDaysResponse(days=days, eligible=eligible))


@router.get("/{worker_id}/health-checkups", response_model=ApiResponse[list[HealthCheckup]])
async def get_health_checkups(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get worker health check-ups."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    checkups = firebase_service.query_documents(
        "health_checkups",
        filters=[("worker_id", "==", worker_id)],
        order_by="checkup_date"
    )
    
    return ApiResponse(data=[HealthCheckup(**c) for c in checkups])


@router.post("/{worker_id}/health-checkup", response_model=ApiResponse[None])
async def record_health_checkup(
    worker_id: str,
    data: dict,
    current_user: dict = Depends(require_admin)
):
    """Record health check-up."""
    worker = firebase_service.get_document("workers", worker_id)
    
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    data["worker_id"] = worker_id
    firebase_service.create_document("health_checkups", data)
    
    return ApiResponse(data=None, message="Health checkup recorded")