"""Payments router for payment requisitions and approval workflows."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse, PaginatedResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/payments", tags=["payments"])
firebase = FirebaseService()


@router.get("/requisitions")
async def get_requisitions(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get all payment requisitions."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("payment_requisitions", filters)
    
    total = len(docs)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = docs[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Requisitions retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/requisitions/{requisition_id}")
async def get_requisition(
    requisition_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get requisition by ID."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    return ApiResponse(
        success=True,
        message="Requisition retrieved",
        data=doc
    )


@router.post("/requisitions")
async def create_requisition(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create new payment requisition."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    requisition_data = {
        **data,
        "companyId": company_id,
        "requestedBy": current_user["uid"],
        "requestedByName": user_doc.get("displayName", ""),
        "status": "draft",
        "approvalStatus": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("payment_requisitions", requisition_data)
    requisition_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Requisition created",
        data=requisition_data
    )


@router.put("/requisitions/{requisition_id}")
async def update_requisition(
    requisition_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update requisition."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("payment_requisitions", requisition_id, updates)
    
    return ApiResponse(
        success=True,
        message="Requisition updated",
        data={**doc, **updates}
    )


@router.patch("/requisitions/{requisition_id}/submit")
async def submit_requisition(
    requisition_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Submit requisition for approval."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    updates = {
        "status": "submitted",
        "submittedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("payment_requisitions", requisition_id, updates)
    
    return ApiResponse(
        success=True,
        message="Requisition submitted",
        data={**doc, **updates}
    )


@router.patch("/requisitions/{requisition_id}/approve")
async def approve_requisition(
    requisition_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Approve requisition."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    user_doc = firebase.get_document("users", current_user["uid"])
    
    updates = {
        "status": "approved",
        "approvalStatus": "approved",
        "approvedBy": data.get("approverId"),
        "approvedByName": user_doc.get("displayName", ""),
        "approvedAt": datetime.now().isoformat(),
        "approvalRemarks": data.get("remarks"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("payment_requisitions", requisition_id, updates)
    
    return ApiResponse(
        success=True,
        message="Requisition approved",
        data={**doc, **updates}
    )


@router.patch("/requisitions/{requisition_id}/reject")
async def reject_requisition(
    requisition_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Reject requisition."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    updates = {
        "status": "rejected",
        "approvalStatus": "rejected",
        "rejectionReason": data.get("remarks"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("payment_requisitions", requisition_id, updates)
    
    return ApiResponse(
        success=True,
        message="Requisition rejected",
        data={**doc, **updates}
    )


@router.patch("/requisitions/{requisition_id}/pay")
async def mark_requisition_paid(
    requisition_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Mark requisition as paid."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    updates = {
        "status": "paid",
        "paymentDetails": data,
        "paidAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("payment_requisitions", requisition_id, updates)
    
    return ApiResponse(
        success=True,
        message="Requisition marked as paid",
        data={**doc, **updates}
    )


@router.delete("/requisitions/{requisition_id}")
async def delete_requisition(
    requisition_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete requisition."""
    doc = firebase.get_document("payment_requisitions", requisition_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Requisition not found")
    
    firebase.delete_document("payment_requisitions", requisition_id)
    
    return ApiResponse(
        success=True,
        message="Requisition deleted"
    )


@router.get("/approval-matrix/{company_id}")
async def get_approval_matrix(
    company_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get approval matrix for a company."""
    filters = [("companyId", "==", company_id)]
    docs = firebase.query_documents("approval_matrix", filters, order_by="order")
    
    return ApiResponse(
        success=True,
        message="Approval matrix retrieved",
        data=docs
    )