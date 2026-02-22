"""DPR (Daily Progress Report) router."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/dpr", tags=["dpr"])
firebase = FirebaseService()


@router.get("/project/{project_id}")
async def get_dpr_by_project(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all DPRs for a project."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("dpr_reports", filters, order_by="date", limit=100)
    
    return ApiResponse(
        success=True,
        message="DPR reports retrieved",
        data=docs
    )


@router.get("/project/{project_id}/month/{month_year}")
async def get_dpr_by_month(
    project_id: str,
    month_year: str,
    current_user: dict = Depends(get_current_user)
):
    """Get DPRs for a project and month (YYYY-MM)."""
    filters = [
        ("projectId", "==", project_id),
        ("monthYear", "==", month_year)
    ]
    docs = firebase.query_documents("dpr_reports", filters)
    
    return ApiResponse(
        success=True,
        message="DPR reports retrieved",
        data=docs
    )


@router.get("/{dpr_id}")
async def get_dpr_by_id(
    dpr_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get DPR by ID."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    return ApiResponse(
        success=True,
        message="DPR retrieved",
        data=doc
    )


@router.post("")
async def create_dpr(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create a new DPR."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    dpr_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "draft",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("dpr_reports", dpr_data)
    dpr_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="DPR created",
        data=dpr_data
    )


@router.put("/{dpr_id}")
async def update_dpr(
    dpr_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update a DPR."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("dpr_reports", dpr_id, updates)
    
    return ApiResponse(
        success=True,
        message="DPR updated",
        data={**doc, **updates}
    )


@router.patch("/{dpr_id}/submit")
async def submit_dpr(
    dpr_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Submit a DPR for approval."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    updates = {
        "status": "submitted",
        "submittedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("dpr_reports", dpr_id, updates)
    
    return ApiResponse(
        success=True,
        message="DPR submitted",
        data={**doc, **updates}
    )


@router.patch("/{dpr_id}/approve")
async def approve_dpr(
    dpr_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Approve a DPR."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    updates = {
        "status": "approved",
        "approvedBy": data.get("approverId"),
        "approvedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("dpr_reports", dpr_id, updates)
    
    return ApiResponse(
        success=True,
        message="DPR approved",
        data={**doc, **updates}
    )


@router.patch("/{dpr_id}/reject")
async def reject_dpr(
    dpr_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Reject a DPR."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    updates = {
        "status": "rejected",
        "rejectionReason": data.get("reason"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("dpr_reports", dpr_id, updates)
    
    return ApiResponse(
        success=True,
        message="DPR rejected",
        data={**doc, **updates}
    )


@router.delete("/{dpr_id}")
async def delete_dpr(
    dpr_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a DPR."""
    doc = firebase.get_document("dpr_reports", dpr_id)
    if not doc:
        raise HTTPException(status_code=404, detail="DPR not found")
    
    firebase.delete_document("dpr_reports", dpr_id)
    
    return ApiResponse(
        success=True,
        message="DPR deleted"
    )


@router.get("/project/{project_id}/statistics")
async def get_dpr_statistics(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get DPR statistics for a project."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("dpr_reports", filters)
    
    total = len(docs)
    approved = sum(1 for d in docs if d.get("status") == "approved")
    pending = sum(1 for d in docs if d.get("status") in ["draft", "submitted"])
    total_photos = sum(len(d.get("photos", [])) for d in docs)
    total_manpower = sum(d.get("manpower", 0) for d in docs)
    avg_work_items = sum(len(d.get("workItems", [])) for d in docs) / total if total > 0 else 0
    
    return ApiResponse(
        success=True,
        message="DPR statistics retrieved",
        data={
            "totalReports": total,
            "approvedReports": approved,
            "pendingReports": pending,
            "totalPhotos": total_photos,
            "averageWorkItems": round(avg_work_items, 2),
            "totalManpower": total_manpower
        }
    )