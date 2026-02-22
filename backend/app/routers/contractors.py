"""Contractors router."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query

from app.models.common import ApiResponse, PaginatedResponse
from app.models.contractor import Contractor, CreateContractorRequest, UpdateContractorRequest
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/contractors", tags=["Contractors"])


@router.get("", response_model=ApiResponse[PaginatedResponse[Contractor]])
async def get_contractors(
    status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all contractors for company."""
    filters = [("company_id", "==", current_user["company_id"])]
    
    if status:
        filters.append(("status", "==", status))
    
    all_contractors = firebase_service.query_documents(
        "contractors",
        filters=filters,
        order_by="name"
    )
    
    if search:
        search_lower = search.lower()
        all_contractors = [
            c for c in all_contractors
            if search_lower in c.get("name", "").lower()
        ]
    
    total = len(all_contractors)
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    
    return ApiResponse(
        data=PaginatedResponse(
            items=[Contractor(**c) for c in all_contractors[start_idx:end_idx]],
            total=total,
            page=page,
            per_page=per_page,
            total_pages=(total + per_page - 1) // per_page
        )
    )


@router.get("/{contractor_id}", response_model=ApiResponse[Contractor])
async def get_contractor(
    contractor_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get contractor by ID."""
    contractor = firebase_service.get_document("contractors", contractor_id)
    
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
    
    if contractor["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ApiResponse(data=Contractor(**contractor))


@router.post("", response_model=ApiResponse[Contractor])
async def create_contractor(
    data: CreateContractorRequest,
    current_user: dict = Depends(require_admin)
):
    """Create a new contractor."""
    contractor_data = data.model_dump()
    contractor_data["company_id"] = current_user["company_id"]
    contractor_data["status"] = "active"
    contractor_data["compliance_score"] = None
    
    contractor_id = firebase_service.create_document("contractors", contractor_data)
    created = firebase_service.get_document("contractors", contractor_id)
    
    return ApiResponse(data=Contractor(**created), message="Contractor created")


@router.patch("/{contractor_id}", response_model=ApiResponse[Contractor])
async def update_contractor(
    contractor_id: str,
    data: UpdateContractorRequest,
    current_user: dict = Depends(require_admin)
):
    """Update a contractor."""
    contractor = firebase_service.get_document("contractors", contractor_id)
    
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    firebase_service.update_document("contractors", contractor_id, update_data)
    
    updated = firebase_service.get_document("contractors", contractor_id)
    return ApiResponse(data=Contractor(**updated), message="Contractor updated")