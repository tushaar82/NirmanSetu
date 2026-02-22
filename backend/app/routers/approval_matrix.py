"""Approval Matrix router for workflow configurations and approval routing."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/approval-matrix", tags=["approval-matrix"])
firebase = FirebaseService()


@router.get("/configurations")
async def get_approval_configurations(
    company_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get approval matrix configurations for a company."""
    filters = [("companyId", "==", company_id)]
    docs = firebase.query_documents("approval_configurations", filters)
    
    return ApiResponse(
        success=True,
        message="Approval configurations retrieved",
        data=docs
    )


@router.post("/configurations")
async def create_approval_configuration(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create approval matrix configuration."""
    config_data = {
        **data,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("approval_configurations", config_data)
    config_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Approval configuration created",
        data=config_data
    )


@router.put("/configurations/{config_id}")
async def update_approval_configuration(
    config_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update approval configuration."""
    doc = firebase.get_document("approval_configurations", config_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Configuration not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("approval_configurations", config_id, updates)
    
    return ApiResponse(
        success=True,
        message="Configuration updated",
        data={**doc, **updates}
    )


@router.delete("/configurations/{config_id}")
async def delete_approval_configuration(
    config_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete approval configuration."""
    doc = firebase.get_document("approval_configurations", config_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Configuration not found")
    
    firebase.delete_document("approval_configurations", config_id)
    
    return ApiResponse(
        success=True,
        message="Configuration deleted"
    )


@router.get("/workflows")
async def get_workflows(
    company_id: str,
    workflow_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get approval workflows."""
    filters = [("companyId", "==", company_id)]
    if workflow_type:
        filters.append(("type", "==", workflow_type))
    
    docs = firebase.query_documents("approval_workflows", filters)
    
    return ApiResponse(
        success=True,
        message="Workflows retrieved",
        data=docs
    )


@router.get("/workflows/{workflow_id}/steps")
async def get_workflow_steps(
    workflow_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get steps for a workflow."""
    filters = [("workflowId", "==", workflow_id)]
    docs = firebase.query_documents("workflow_steps", filters, order_by="sequence")
    
    return ApiResponse(
        success=True,
        message="Workflow steps retrieved",
        data=docs
    )


@router.post("/workflows")
async def create_workflow(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create approval workflow."""
    workflow_data = {
        **data,
        "createdBy": current_user["uid"],
        "isActive": True,
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("approval_workflows", workflow_data)
    workflow_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Workflow created",
        data=workflow_data
    )


@router.post("/workflows/{workflow_id}/steps")
async def add_workflow_step(
    workflow_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Add step to workflow."""
    step_data = {
        **data,
        "workflowId": workflow_id,
        "createdAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("workflow_steps", step_data)
    step_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Workflow step added",
        data=step_data
    )


@router.get("/requests")
async def get_approval_requests(
    status: Optional[str] = Query(None),
    request_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get approval requests."""
    filters = []
    if status:
        filters.append(("status", "==", status))
    if request_type:
        filters.append(("type", "==", request_type))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("approval_requests", filters)
    
    return ApiResponse(
        success=True,
        message="Approval requests retrieved",
        data=docs
    )


@router.get("/requests/pending")
async def get_pending_approvals(
    current_user: dict = Depends(get_current_user)
):
    """Get pending approvals for current user."""
    filters = [
        ("status", "in", ["pending", "in_review"]),
        ("currentApproverId", "==", current_user["uid"])
    ]
    
    docs = firebase.query_documents("approval_requests", filters)
    
    return ApiResponse(
        success=True,
        message="Pending approvals retrieved",
        data=docs
    )


@router.get("/requests/{request_id}")
async def get_approval_request(
    request_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get approval request details."""
    doc = firebase.get_document("approval_requests", request_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Get approval history
    history_filters = [("requestId", "==", request_id)]
    history = firebase.query_documents("approval_history", history_filters)
    
    return ApiResponse(
        success=True,
        message="Approval request retrieved",
        data={
            "request": doc,
            "history": history
        }
    )


@router.post("/requests")
async def create_approval_request(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create approval request."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    request_data = {
        **data,
        "companyId": company_id,
        "requestorId": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("approval_requests", request_data)
    request_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Approval request created",
        data=request_data
    )


@router.post("/requests/{request_id}/approve")
async def approve_request(
    request_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Approve a request."""
    doc = firebase.get_document("approval_requests", request_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Add to history
    history_entry = {
        "requestId": request_id,
        "action": "approved",
        "actorId": current_user["uid"],
        "comments": data.get("comments"),
        "createdAt": datetime.now().isoformat()
    }
    firebase.create_document("approval_history", history_entry)
    
    # Update request
    updates = {
        "status": "approved",
        "approvedBy": current_user["uid"],
        "approvedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("approval_requests", request_id, updates)
    
    return ApiResponse(
        success=True,
        message="Request approved",
        data={**doc, **updates}
    )


@router.post("/requests/{request_id}/reject")
async def reject_request(
    request_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Reject a request."""
    doc = firebase.get_document("approval_requests", request_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Add to history
    history_entry = {
        "requestId": request_id,
        "action": "rejected",
        "actorId": current_user["uid"],
        "comments": data.get("comments"),
        "reason": data.get("reason"),
        "createdAt": datetime.now().isoformat()
    }
    firebase.create_document("approval_history", history_entry)
    
    # Update request
    updates = {
        "status": "rejected",
        "rejectedBy": current_user["uid"],
        "rejectedAt": datetime.now().isoformat(),
        "rejectionReason": data.get("reason"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("approval_requests", request_id, updates)
    
    return ApiResponse(
        success=True,
        message="Request rejected",
        data={**doc, **updates}
    )