"""Project Health router for project monitoring and health assessment."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/project-health", tags=["project-health"])
firebase = FirebaseService()


@router.get("/projects/{project_id}/health")
async def get_project_health(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get overall project health status."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get financial health
    budget_filters = [("projectId", "==", project_id)]
    budgets = firebase.query_documents("budgets", budget_filters)
    budget = budgets[0] if budgets else {}
    
    transactions = firebase.query_documents("cost_transactions", budget_filters)
    total_budget = budget.get("totalAmount", 0)
    total_actual = sum(t.get("amount", 0) for t in transactions)
    cost_variance = ((total_budget - total_actual) / total_budget * 100) if total_budget > 0 else 0
    
    # Get worker compliance
    worker_filters = [("projectId", "==", project_id)]
    workers = firebase.query_documents("workers", worker_filters)
    total_workers = len(workers)
    safety_trained = sum(1 for w in workers if w.get("safetyTrainingCompleted", False))
    safety_rate = (safety_trained / total_workers * 100) if total_workers > 0 else 0
    
    # Get pending compliance
    compliance_filters = [("projectId", "==", project_id), ("status", "!=", "completed")]
    pending_compliance = firebase.query_documents("compliance_tasks", compliance_filters)
    
    # Calculate overall health score
    health_score = 100
    if cost_variance < -10:
        health_score -= 20
    elif cost_variance < -5:
        health_score -= 10
    
    if safety_rate < 80:
        health_score -= 20
    elif safety_rate < 90:
        health_score -= 10
    
    health_score -= min(len(pending_compliance) * 2, 20)
    
    status = "healthy" if health_score >= 80 else "at_risk" if health_score >= 60 else "critical"
    
    return ApiResponse(
        success=True,
        message="Project health retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "healthScore": max(health_score, 0),
            "status": status,
            "financialHealth": {
                "budget": total_budget,
                "actual": total_actual,
                "variancePercent": round(cost_variance, 2),
                "status": "on_track" if cost_variance > -10 else "over_budget"
            },
            "workforceHealth": {
                "totalWorkers": total_workers,
                "safetyTrained": safety_trained,
                "safetyRate": round(safety_rate, 1)
            },
            "complianceHealth": {
                "pendingTasks": len(pending_compliance)
            }
        }
    )


@router.get("/projects/{project_id}/metrics")
async def get_project_metrics(
    project_id: str,
    metric_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get detailed project metrics."""
    filters = [("projectId", "==", project_id)]
    if metric_type:
        filters.append(("type", "==", metric_type))
    
    docs = firebase.query_documents("project_metrics", filters)
    
    return ApiResponse(
        success=True,
        message="Project metrics retrieved",
        data=docs
    )


@router.post("/projects/{project_id}/metrics")
async def record_project_metric(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Record a project metric."""
    metric_data = {
        **data,
        "projectId": project_id,
        "recordedBy": current_user["uid"],
        "recordedAt": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("project_metrics", metric_data)
    metric_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Metric recorded",
        data=metric_data
    )


@router.get("/projects/{project_id}/risks")
async def get_project_risks(
    project_id: str,
    severity: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get project risks."""
    filters = [("projectId", "==", project_id)]
    if severity:
        filters.append(("severity", "==", severity))
    
    docs = firebase.query_documents("project_risks", filters)
    
    return ApiResponse(
        success=True,
        message="Project risks retrieved",
        data=docs
    )


@router.post("/projects/{project_id}/risks")
async def create_project_risk(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create a project risk record."""
    risk_data = {
        **data,
        "projectId": project_id,
        "identifiedBy": current_user["uid"],
        "status": "open",
        "identifiedAt": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("project_risks", risk_data)
    risk_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Risk recorded",
        data=risk_data
    )


@router.patch("/projects/{project_id}/risks/{risk_id}")
async def update_project_risk(
    project_id: str,
    risk_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update a project risk."""
    doc = firebase.get_document("project_risks", risk_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Risk not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("project_risks", risk_id, updates)
    
    return ApiResponse(
        success=True,
        message="Risk updated",
        data={**doc, **updates}
    )


@router.get("/projects/{project_id}/milestones")
async def get_project_milestones(
    project_id: str,
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get project milestones."""
    filters = [("projectId", "==", project_id)]
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("project_milestones", filters)
    
    return ApiResponse(
        success=True,
        message="Project milestones retrieved",
        data=docs
    )


@router.post("/projects/{project_id}/milestones")
async def create_milestone(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create a project milestone."""
    milestone_data = {
        **data,
        "projectId": project_id,
        "status": "planned",
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("project_milestones", milestone_data)
    milestone_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Milestone created",
        data=milestone_data
    )


@router.patch("/projects/{project_id}/milestones/{milestone_id}")
async def update_milestone(
    project_id: str,
    milestone_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update a milestone."""
    doc = firebase.get_document("project_milestones", milestone_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Milestone not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    if data.get("status") == "completed" and doc.get("status") != "completed":
        updates["completedAt"] = datetime.now().isoformat()
        updates["completedBy"] = current_user["uid"]
    
    firebase.update_document("project_milestones", milestone_id, updates)
    
    return ApiResponse(
        success=True,
        message="Milestone updated",
        data={**doc, **updates}
    )


@router.get("/projects/{project_id}/progress")
async def get_project_progress(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project progress summary."""
    # Get milestones
    milestone_filters = [("projectId", "==", project_id)]
    milestones = firebase.query_documents("project_milestones", milestone_filters)
    
    total = len(milestones)
    completed = sum(1 for m in milestones if m.get("status") == "completed")
    in_progress = sum(1 for m in milestones if m.get("status") == "in_progress")
    
    progress_percent = (completed / total * 100) if total > 0 else 0
    
    return ApiResponse(
        success=True,
        message="Project progress retrieved",
        data={
            "projectId": project_id,
            "totalMilestones": total,
            "completed": completed,
            "inProgress": in_progress,
            "progressPercent": round(progress_percent, 1)
        }
    )


@router.get("/portfolio/health")
async def get_portfolio_health(
    current_user: dict = Depends(get_current_user)
):
    """Get health summary for all projects in portfolio."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    projects = firebase.query_documents("projects", filters)
    
    health_data = []
    for project in projects:
        proj_id = project.get("id")
        proj_name = project.get("name")
        status = project.get("status")
        
        # Get simple metrics for portfolio view
        health_data.append({
            "projectId": proj_id,
            "projectName": proj_name,
            "status": status,
            "healthStatus": "healthy"  # Simplified for portfolio view
        })
    
    return ApiResponse(
        success=True,
        message="Portfolio health retrieved",
        data=health_data
    )
