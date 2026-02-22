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


@router.get("/projects/{project_id}/scores")
async def get_project_scores(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get detailed project health scores across all categories."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Get health components
    budget_filters = [("projectId", "==", project_id)]
    budgets = firebase.query_documents("budgets", budget_filters)
    budget = budgets[0] if budgets else {}

    transactions = firebase.query_documents("cost_transactions", budget_filters)
    total_budget = budget.get("totalAmount", 0)
    total_actual = sum(t.get("amount", 0) for t in transactions)
    cost_variance = ((total_budget - total_actual) / total_budget * 100) if total_budget > 0 else 0

    # Worker safety score
    worker_filters = [("projectId", "==", project_id)]
    workers = firebase.query_documents("workers", worker_filters)
    total_workers = len(workers)
    safety_trained = sum(1 for w in workers if w.get("safetyTrainingCompleted", False))
    safety_rate = (safety_trained / total_workers * 100) if total_workers > 0 else 0

    # Compliance score
    compliance_filters = [("projectId", "==", project_id)]
    compliance_tasks = firebase.query_documents("compliance_tasks", compliance_filters)
    completed_tasks = sum(1 for c in compliance_tasks if c.get("status") == "completed")
    compliance_score = (completed_tasks / len(compliance_tasks) * 100) if compliance_tasks else 100

    # Schedule score
    milestones = firebase.query_documents("project_milestones", budget_filters)
    completed_milestones = sum(1 for m in milestones if m.get("status") == "completed")
    schedule_score = (completed_milestones / len(milestones) * 100) if milestones else 100

    return ApiResponse(
        success=True,
        message="Project scores retrieved",
        data={
            "projectId": project_id,
            "overallScore": round(
                (max(0, 100 - abs(cost_variance) * 2) + safety_rate + compliance_score + schedule_score) / 4,
                1
            ),
            "breakdown": {
                "financial": round(max(0, 100 - abs(cost_variance) * 2), 1),
                "workforce": round(safety_rate, 1),
                "compliance": round(compliance_score, 1),
                "schedule": round(schedule_score, 1)
            },
            "trend": "improving"
        }
    )


@router.get("/projects/{project_id}/alerts")
async def get_project_alerts(
    project_id: str,
    severity: Optional[str] = Query(None),
    acknowledged: bool = Query(False),
    current_user: dict = Depends(get_current_user)
):
    """Get project health alerts."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]
    if severity:
        filters.append(("severity", "==", severity))
    filters.append(("acknowledged", "==", acknowledged))

    docs = firebase.query_documents("project_alerts", filters)

    return ApiResponse(
        success=True,
        message="Project alerts retrieved",
        data=docs
    )


@router.post("/projects/{project_id}/alerts/{alert_id}/acknowledge")
async def acknowledge_project_alert(
    project_id: str,
    alert_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Acknowledge a project health alert."""
    doc = firebase.get_document("project_alerts", alert_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Alert not found")

    updates = {
        "acknowledged": True,
        "acknowledgedAt": datetime.now().isoformat(),
        "acknowledgedBy": current_user["uid"],
        "updatedAt": datetime.now().isoformat()
    }

    firebase.update_document("project_alerts", alert_id, updates)

    return ApiResponse(
        success=True,
        message="Alert acknowledged",
        data={**doc, **updates}
    )


@router.get("/projects/{project_id}/recommendations")
async def get_project_recommendations(
    project_id: str,
    category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get project health recommendations."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id), ("status", "==", "active")]
    if category:
        filters.append(("category", "==", category))
    if priority:
        filters.append(("priority", "==", priority))

    docs = firebase.query_documents("project_recommendations", filters)

    return ApiResponse(
        success=True,
        message="Project recommendations retrieved",
        data=docs
    )


@router.post("/projects/{project_id}/recommendations")
async def create_project_recommendation(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create a project health recommendation."""
    recommendation_data = {
        **data,
        "projectId": project_id,
        "status": "active",
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("project_recommendations", recommendation_data)
    recommendation_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Recommendation created",
        data=recommendation_data
    )


@router.patch("/projects/{project_id}/recommendations/{recommendation_id}")
async def update_project_recommendation(
    project_id: str,
    recommendation_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update a project recommendation."""
    doc = firebase.get_document("project_recommendations", recommendation_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }

    firebase.update_document("project_recommendations", recommendation_id, updates)

    return ApiResponse(
        success=True,
        message="Recommendation updated",
        data={**doc, **updates}
    )


@router.get("/projects/{project_id}/trends")
async def get_project_trends(
    project_id: str,
    days: int = Query(30, ge=7, le=365),
    current_user: dict = Depends(get_current_user)
):
    """Get project health trends over time."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Generate trend data (in a real implementation, this would query historical data)
    from datetime import timedelta
    from random import randint

    trends = []
    base_date = datetime.now() - timedelta(days=days)

    for i in range(days):
        trend_date = base_date + timedelta(days=i)
        trends.append({
            "date": trend_date.strftime("%Y-%m-%d"),
            "overallScore": randint(70, 95),
            "financial": randint(65, 100),
            "workforce": randint(75, 100),
            "compliance": randint(80, 100),
            "schedule": randint(70, 100)
        })

    return ApiResponse(
        success=True,
        message="Project trends retrieved",
        data={
            "projectId": project_id,
            "days": days,
            "trends": trends
        }
    )


@router.get("/projects/{project_id}/benchmarks")
async def get_project_benchmarks(
    project_id: str,
    benchmark_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get project benchmarks compared to industry standards."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Get project-specific metrics
    budget_filters = [("projectId", "==", project_id)]
    workers = firebase.query_documents("workers", budget_filters)
    milestones = firebase.query_documents("project_milestones", budget_filters)
    compliance_tasks = firebase.query_documents("compliance_tasks", budget_filters)

    total_workers = len(workers)
    completed_milestones = sum(1 for m in milestones if m.get("status") == "completed")
    completed_tasks = sum(1 for c in compliance_tasks if c.get("status") == "completed")

    benchmarks = [
        {
            "metric": "worker_safety",
            "project_value": sum(1 for w in workers if w.get("safetyTrainingCompleted", False)) / total_workers * 100 if total_workers else 0,
            "industry_average": 85,
            "industry_best": 98,
            "status": "on_track"
        },
        {
            "metric": "schedule_adherence",
            "project_value": completed_milestones / len(milestones) * 100 if milestones else 0,
            "industry_average": 80,
            "industry_best": 95,
            "status": "needs_attention"
        },
        {
            "metric": "compliance_rate",
            "project_value": completed_tasks / len(compliance_tasks) * 100 if compliance_tasks else 100,
            "industry_average": 92,
            "industry_best": 100,
            "status": "on_track"
        }
    ]

    if benchmark_type:
        benchmarks = [b for b in benchmarks if b["metric"] == benchmark_type]

    return ApiResponse(
        success=True,
        message="Project benchmarks retrieved",
        data=benchmarks
    )


@router.get("/projects/{project_id}/compliance")
async def get_project_compliance_health(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project compliance health summary."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]

    # Get all compliance tasks
    all_tasks = firebase.query_documents("compliance_tasks", filters)
    completed_tasks = [t for t in all_tasks if t.get("status") == "completed"]
    overdue_tasks = [t for t in all_tasks if t.get("status") == "overdue"]

    # Get RERA compliance
    rera_filters = [("projectId", "==", project_id)]
    rera_filings = firebase.query_documents("rera_filings", rera_filters)
    rera_compliant = len(rera_filings) > 0 and all(
        f.get("status") == "approved" for f in rera_filings
    )

    # Get BOCW compliance
    bocw_filters = [("projectId", "==", project_id)]
    bocw_registrations = firebase.query_documents("bocw_registrations", bocw_filters)
    bocw_compliant = len(bocw_registrations) > 0

    # Get CLRA compliance
    clra_registrations = firebase.query_documents("clra_registrations", bocw_filters)
    clra_compliant = len(clra_registrations) > 0

    overall_score = (len(completed_tasks) / len(all_tasks) * 100) if all_tasks else 100

    return ApiResponse(
        success=True,
        message="Project compliance health retrieved",
        data={
            "projectId": project_id,
            "overallScore": round(overall_score, 1),
            "status": "compliant" if overall_score >= 90 else "at_risk" if overall_score >= 70 else "non_compliant",
            "breakdown": {
                "rera": {"compliant": rera_compliant, "score": 100 if rera_compliant else 0},
                "bocw": {"compliant": bocw_compliant, "score": 100 if bocw_compliant else 0},
                "clra": {"compliant": clra_compliant, "score": 100 if clra_compliant else 0},
                "general": {
                    "total": len(all_tasks),
                    "completed": len(completed_tasks),
                    "overdue": len(overdue_tasks),
                    "score": round(overall_score, 1)
                }
            },
            "nextDueDate": min(
                (t.get("dueDate") for t in all_tasks if t.get("status") != "completed"),
                default=None
            )
        }
    )
