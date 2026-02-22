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


@router.get("/rules")
async def get_approval_rules(
    company_id: Optional[str] = Query(None),
    rule_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get approval rules/filters."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = company_id or user_doc.get("companyId") if user_doc else None

    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if rule_type:
        filters.append(("ruleType", "==", rule_type))

    docs = firebase.query_documents("approval_rules", filters)

    return ApiResponse(
        success=True,
        message="Approval rules retrieved",
        data=docs
    )


@router.post("/rules")
async def create_approval_rule(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create approval rule/filter."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    rule_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "isActive": True,
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("approval_rules", rule_data)
    rule_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Approval rule created",
        data=rule_data
    )


@router.put("/rules/{rule_id}")
async def update_approval_rule(
    rule_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update approval rule."""
    doc = firebase.get_document("approval_rules", rule_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Rule not found")

    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }

    firebase.update_document("approval_rules", rule_id, updates)

    return ApiResponse(
        success=True,
        message="Rule updated",
        data={**doc, **updates}
    )


@router.delete("/rules/{rule_id}")
async def delete_approval_rule(
    rule_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete approval rule."""
    doc = firebase.get_document("approval_rules", rule_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Rule not found")

    firebase.delete_document("approval_rules", rule_id)

    return ApiResponse(
        success=True,
        message="Rule deleted"
    )


@router.get("/approvals/pending")
async def get_all_pending_approvals(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user)
):
    """Get all pending approvals with pagination."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = [
        ("status", "in", ["pending", "in_review"])
    ]
    if company_id:
        filters.append(("companyId", "==", company_id))

    docs = firebase.query_documents("approval_requests", filters)

    # Apply pagination
    total = len(docs)
    paginated = docs[offset:offset + limit]

    return ApiResponse(
        success=True,
        message="Pending approvals retrieved",
        data={
            "items": paginated,
            "total": total,
            "limit": limit,
            "offset": offset
        }
    )


@router.get("/approvals/history")
async def get_approvals_history(
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user)
):
    """Get approval history with filters."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if status:
        filters.append(("status", "==", status))

    docs = firebase.query_documents("approval_requests", filters)

    # Filter by date range if provided
    if start_date:
        docs = [d for d in docs if d.get("createdAt", "") >= start_date]
    if end_date:
        docs = [d for d in docs if d.get("createdAt", "") <= end_date]

    # Sort by createdAt descending
    docs.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    # Apply pagination
    total = len(docs)
    paginated = docs[offset:offset + limit]

    return ApiResponse(
        success=True,
        message="Approval history retrieved",
        data={
            "items": paginated,
            "total": total,
            "limit": limit,
            "offset": offset
        }
    )


@router.post("/approvals/submit")
async def submit_approval(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Submit a new approval request."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    # Determine approvers based on amount and workflow
    amount = data.get("amount", 0)
    workflow_id = data.get("workflowId")

    approvers = []
    if workflow_id:
        # Get workflow steps
        step_filters = [("workflowId", "==", workflow_id)]
        steps = firebase.query_documents("workflow_steps", step_filters, order_by="sequence")
        approvers = [s.get("approverId") for s in steps if s.get("approverId")]

    request_data = {
        **data,
        "companyId": company_id,
        "requestorId": current_user["uid"],
        "status": "pending",
        "approvers": approvers,
        "currentApproverIndex": 0,
        "currentApproverId": approvers[0] if approvers else None,
        "submittedAt": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("approval_requests", request_data)
    request_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Approval submitted",
        data=request_data
    )


@router.get("/summary")
async def get_approval_summary(
    company_id: Optional[str] = Query(None),
    period: str = Query("30d"),
    current_user: dict = Depends(get_current_user)
):
    """Get approval summary statistics."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = company_id or user_doc.get("companyId")

    filters = [("companyId", "==", company_id)] if company_id else []
    requests = firebase.query_documents("approval_requests", filters)

    pending = [r for r in requests if r.get("status") in ["pending", "in_review"]]
    approved = [r for r in requests if r.get("status") == "approved"]
    rejected = [r for r in requests if r.get("status") == "rejected"]

    total_amount = sum(r.get("amount", 0) for r in requests)
    approved_amount = sum(r.get("amount", 0) for r in approved)
    pending_amount = sum(r.get("amount", 0) for r in pending)

    # Calculate average approval time
    approval_times = []
    for r in approved:
        submitted = r.get("submittedAt")
        approved_at = r.get("approvedAt")
        if submitted and approved_at:
            from datetime import datetime as dt
            try:
                submitted_dt = dt.fromisoformat(submitted.replace("Z", "+00:00"))
                approved_dt = dt.fromisoformat(approved_at.replace("Z", "+00:00"))
                approval_times.append((approved_dt - submitted_dt).total_seconds() / 3600)
            except:
                pass

    avg_approval_time = sum(approval_times) / len(approval_times) if approval_times else 0

    return ApiResponse(
        success=True,
        message="Approval summary retrieved",
        data={
            "period": period,
            "counts": {
                "total": len(requests),
                "pending": len(pending),
                "approved": len(approved),
                "rejected": len(rejected)
            },
            "amounts": {
                "total": round(total_amount, 2),
                "approved": round(approved_amount, 2),
                "pending": round(pending_amount, 2)
            },
            "averageApprovalTimeHours": round(avg_approval_time, 1),
            "approvalRate": round(len(approved) / len(requests) * 100, 1) if requests else 0
        }
    )


@router.post("/validate")
async def validate_approval_request(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Validate approval request without submitting."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    errors = []
    warnings = []

    # Validate amount
    amount = data.get("amount", 0)
    if amount <= 0:
        errors.append("Amount must be greater than 0")

    # Check against approval limits
    if company_id:
        config_filters = [("companyId", "==", company_id)]
        configs = firebase.query_documents("approval_configurations", config_filters)

        for config in configs:
            max_amount = config.get("maxAmount", float("inf"))
            if amount > max_amount:
                warnings.append(f"Amount exceeds limit for approval level: {max_amount}")

    # Check required fields
    required_fields = ["type", "description"]
    for field in required_fields:
        if not data.get(field):
            errors.append(f"{field} is required")

    # Validate workflow
    workflow_id = data.get("workflowId")
    if workflow_id:
        workflow = firebase.get_document("approval_workflows", workflow_id)
        if not workflow:
            errors.append("Invalid workflow ID")
        elif not workflow.get("isActive", True):
            errors.append("Selected workflow is not active")

    is_valid = len(errors) == 0

    return ApiResponse(
        success=True,
        message="Validation completed",
        data={
            "isValid": is_valid,
            "errors": errors,
            "warnings": warnings,
            "canSubmit": is_valid
        }
    )