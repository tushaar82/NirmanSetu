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


@router.get("/trends")
async def get_cost_trends(
    project_id: Optional[str] = Query(None),
    cost_type: Optional[str] = Query(None),
    period: str = Query("6m"),
    current_user: dict = Depends(get_current_user)
):
    """Get cost trend analysis."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if cost_type:
        filters.append(("type", "==", cost_type))

    transactions = firebase.query_documents("cost_transactions", filters)

    # Group by month
    from collections import defaultdict
    monthly_data = defaultdict(lambda: {"budget": 0, "actual": 0})

    for t in transactions:
        month = t.get("date", "")[:7]  # YYYY-MM
        monthly_data[month]["actual"] += t.get("amount", 0)

    # Get budget data
    budget_filters = [("companyId", "==", company_id)] if company_id else []
    if project_id:
        budget_filters.append(("projectId", "==", project_id))
    budgets = firebase.query_documents("budgets", budget_filters)

    for b in budgets:
        month = b.get("month", "")
        monthly_data[month]["budget"] += b.get("amount", 0)

    # Convert to list and sort
    trends = [
        {"month": month, **data}
        for month, data in sorted(monthly_data.items())
    ]

    return ApiResponse(
        success=True,
        message="Cost trends retrieved",
        data=trends
    )


@router.get("/comparison")
async def get_cost_comparison(
    project_ids: str = Query(..., description="Comma-separated project IDs"),
    metric: str = Query("total_cost"),
    current_user: dict = Depends(get_current_user)
):
    """Compare costs across multiple projects."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    project_ids_list = [p.strip() for p in project_ids.split(",")]

    comparison_data = []
    for pid in project_ids_list:
        project = firebase.get_document("projects", pid)
        if not project:
            continue

        filters = [("projectId", "==", pid)]
        transactions = firebase.query_documents("cost_transactions", filters)

        total_cost = sum(t.get("amount", 0) for t in transactions)

        comparison_data.append({
            "projectId": pid,
            "projectName": project.get("name"),
            "totalCost": round(total_cost, 2),
            "budget": project.get("budget", 0),
            "variance": round(project.get("budget", 0) - total_cost, 2),
            "variancePercent": round((project.get("budget", 0) - total_cost) / project.get("budget", 1) * 100, 1) if project.get("budget") else 0
        })

    return ApiResponse(
        success=True,
        message="Cost comparison retrieved",
        data=comparison_data
    )


@router.get("/forecast")
async def get_cost_forecast(
    project_id: str,
    months: int = Query(6, ge=1, le=24),
    current_user: dict = Depends(get_current_user)
):
    """Get cost forecast for a project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Get historical data
    filters = [("projectId", "==", project_id)]
    transactions = firebase.query_documents("cost_transactions", filters)

    # Calculate average monthly spend
    monthly_totals = {}
    for t in transactions:
        month = t.get("date", "")[:7]
        monthly_totals[month] = monthly_totals.get(month, 0) + t.get("amount", 0)

    avg_monthly = sum(monthly_totals.values()) / len(monthly_totals) if monthly_totals else 0

    # Generate forecast
    from datetime import timedelta
    forecasts = []
    base_date = datetime.now()

    for i in range(1, months + 1):
        forecast_date = base_date + timedelta(days=30 * i)
        # Simple linear projection with some variance
        forecast_amount = avg_monthly * (1 + (i * 0.02))  # 2% monthly increase assumption

        forecasts.append({
            "month": forecast_date.strftime("%Y-%m"),
            "forecastedCost": round(forecast_amount, 2),
            "confidence": max(0.5, 1 - (i * 0.05))  # Decreasing confidence over time
        })

    total_forecast = sum(f["forecastedCost"] for f in forecasts)

    return ApiResponse(
        success=True,
        message="Cost forecast retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "historicalAverage": round(avg_monthly, 2),
            "forecastPeriodMonths": months,
            "totalForecast": round(total_forecast, 2),
            "forecasts": forecasts
        }
    )


@router.get("/variance-reports")
async def get_variance_reports(
    project_id: Optional[str] = Query(None),
    threshold: float = Query(10.0),
    current_user: dict = Depends(get_current_user)
):
    """Get detailed variance reports."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    filters = [("companyId", "==", company_id)] if company_id else []
    if project_id:
        filters.append(("projectId", "==", project_id))

    # Get budgets and actuals
    budgets = firebase.query_documents("budgets", filters)
    transactions = firebase.query_documents("cost_transactions", filters)

    # Calculate variances by category
    from collections import defaultdict
    category_totals = defaultdict(lambda: {"budget": 0, "actual": 0})

    for b in budgets:
        cat = b.get("category", "general")
        category_totals[cat]["budget"] += b.get("amount", 0)

    for t in transactions:
        cat = t.get("category", "general")
        category_totals[cat]["actual"] += t.get("amount", 0)

    # Calculate variances
    variances = []
    for category, totals in category_totals.items():
        budget = totals["budget"]
        actual = totals["actual"]
        variance = budget - actual
        variance_pct = (variance / budget * 100) if budget else 0

        if abs(variance_pct) >= threshold:
            variances.append({
                "category": category,
                "budget": round(budget, 2),
                "actual": round(actual, 2),
                "variance": round(variance, 2),
                "variancePercent": round(variance_pct, 1),
                "status": "under_budget" if variance > 0 else "over_budget"
            })

    # Sort by absolute variance percentage
    variances.sort(key=lambda x: abs(x["variancePercent"]), reverse=True)

    return ApiResponse(
        success=True,
        message="Variance reports retrieved",
        data=variances
    )
        data={**doc, **updates}
    )