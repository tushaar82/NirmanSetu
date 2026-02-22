"""Cost Control router for budget management and variance tracking."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/cost-control", tags=["cost-control"])
firebase = FirebaseService()


@router.get("/projects/{project_id}/budget")
async def get_project_budget(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project budget."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("budgets", filters)
    
    budget = docs[0] if docs else None
    
    return ApiResponse(
        success=True,
        message="Budget retrieved",
        data=budget
    )


@router.post("/budgets")
async def create_budget(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create project budget."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    budget_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("budgets", budget_data)
    budget_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Budget created",
        data=budget_data
    )


@router.put("/budgets/{budget_id}")
async def update_budget(
    budget_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update budget."""
    doc = firebase.get_document("budgets", budget_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Budget not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("budgets", budget_id, updates)
    
    return ApiResponse(
        success=True,
        message="Budget updated",
        data={**doc, **updates}
    )


@router.post("/budgets/revise")
async def revise_budget(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Revise budget."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    revision_data = {
        **data,
        "companyId": company_id,
        "revisedBy": current_user["uid"],
        "revisionDate": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("budget_revisions", revision_data)
    revision_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Budget revision created",
        data=revision_data
    )


@router.get("/projects/{project_id}/revisions")
async def get_budget_revisions(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get budget revisions for project."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("budget_revisions", filters, order_by="revisionDate")
    
    return ApiResponse(
        success=True,
        message="Budget revisions retrieved",
        data=docs
    )


@router.get("/projects/{project_id}/summary")
async def get_project_summary(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project cost summary."""
    # Get budget
    budget_filters = [("projectId", "==", project_id)]
    budgets = firebase.query_documents("budgets", budget_filters)
    budget = budgets[0] if budgets else {}
    
    # Get transactions
    transaction_filters = [("projectId", "==", project_id)]
    transactions = firebase.query_documents("cost_transactions", transaction_filters)
    
    total_budget = budget.get("totalAmount", 0)
    total_actual = sum(t.get("amount", 0) for t in transactions)
    variance = total_budget - total_actual
    variance_percent = (variance / total_budget * 100) if total_budget > 0 else 0
    
    return ApiResponse(
        success=True,
        message="Project cost summary retrieved",
        data={
            "projectId": project_id,
            "totalBudget": total_budget,
            "totalActual": total_actual,
            "variance": variance,
            "variancePercent": round(variance_percent, 2),
            "status": "on_track" if variance_percent > -10 else "at_risk"
        }
    )


@router.get("/projects/summaries")
async def get_all_project_summaries(
    current_user: dict = Depends(get_current_user)
):
    """Get cost summaries for all projects."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    projects = firebase.query_documents("projects", filters)
    
    summaries = []
    for project in projects:
        proj_id = project.get("id")
        # Get summary for each project
        budget_filters = [("projectId", "==", proj_id)]
        budgets = firebase.query_documents("budgets", budget_filters)
        budget = budgets[0] if budgets else {}
        
        transaction_filters = [("projectId", "==", proj_id)]
        transactions = firebase.query_documents("cost_transactions", transaction_filters)
        
        summaries.append({
            "projectId": proj_id,
            "projectName": project.get("name"),
            "totalBudget": budget.get("totalAmount", 0),
            "totalActual": sum(t.get("amount", 0) for t in transactions),
            "status": project.get("status")
        })
    
    return ApiResponse(
        success=True,
        message="All project summaries retrieved",
        data=summaries
    )


@router.get("/transactions")
async def get_transactions(
    project_id: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get cost transactions."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if category:
        filters.append(("category", "==", category))
    
    docs = firebase.query_documents("cost_transactions", filters)
    
    # Filter by date range if provided
    if start_date or end_date:
        filtered = []
        for doc in docs:
            doc_date = doc.get("date", "")
            if start_date and doc_date < start_date:
                continue
            if end_date and doc_date > end_date:
                continue
            filtered.append(doc)
        docs = filtered
    
    return ApiResponse(
        success=True,
        message="Transactions retrieved",
        data=docs
    )


@router.post("/transactions")
async def create_transaction(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create cost transaction."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    transaction_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("cost_transactions", transaction_data)
    transaction_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Transaction created",
        data=transaction_data
    )


@router.put("/transactions/{transaction_id}")
async def update_transaction(
    transaction_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update transaction."""
    doc = firebase.get_document("cost_transactions", transaction_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("cost_transactions", transaction_id, updates)
    
    return ApiResponse(
        success=True,
        message="Transaction updated",
        data={**doc, **updates}
    )


@router.delete("/transactions/{transaction_id}")
async def delete_transaction(
    transaction_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete transaction."""
    doc = firebase.get_document("cost_transactions", transaction_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    firebase.delete_document("cost_transactions", transaction_id)
    
    return ApiResponse(
        success=True,
        message="Transaction deleted"
    )


@router.get("/alerts")
async def get_alerts(
    project_id: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    unread_only: bool = Query(False),
    current_user: dict = Depends(get_current_user)
):
    """Get variance alerts."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if severity:
        filters.append(("severity", "==", severity))
    if unread_only:
        filters.append(("read", "==", False))
    
    docs = firebase.query_documents("variance_alerts", filters)
    
    return ApiResponse(
        success=True,
        message="Alerts retrieved",
        data=docs
    )


@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Acknowledge variance alert."""
    doc = firebase.get_document("variance_alerts", alert_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    updates = {
        "read": True,
        "acknowledgedBy": current_user["uid"],
        "acknowledgedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("variance_alerts", alert_id, updates)
    
    return ApiResponse(
        success=True,
        message="Alert acknowledged",
        data={**doc, **updates}
    )