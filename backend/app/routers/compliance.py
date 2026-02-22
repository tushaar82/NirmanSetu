"""Compliance router for BOCW, CLRA, and other compliance endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime, date

from app.models.compliance import (
    ComplianceItem, ComplianceChecklistResponse,
    BocwCessCalculation, BocwCessCalculationCreate,
    ClraRegistration, ClraRegistrationCreate,
    BocwRegistration, BocwRegistrationCreate,
    ComplianceCalendarResponse, ComplianceEvent
)
from app.models.common import ApiResponse, PaginatedResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/compliance", tags=["compliance"])
firebase = FirebaseService()


@router.get("/checklist", response_model=ApiResponse[ComplianceChecklistResponse])
async def get_compliance_checklist(
    project_id: Optional[str] = Query(None, description="Filter by project ID"),
    category: Optional[str] = Query(None, description="Filter by category"),
    status: Optional[str] = Query(None, description="Filter by status"),
    current_user: dict = Depends(get_current_user)
):
    """Get compliance checklist with optional filters."""
    # Get user's company
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if category:
        filters.append(("category", "==", category))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("compliance_items", filters)
    items = [ComplianceItem(**doc) for doc in docs]
    
    # Group by category
    by_category = {}
    for item in items:
        if item.category not in by_category:
            by_category[item.category] = []
        by_category[item.category].append(item)
    
    # Calculate stats
    total = len(items)
    completed = sum(1 for item in items if item.status == "completed")
    overdue = sum(1 for item in items if item.status == "overdue")
    
    return ApiResponse(
        success=True,
        message="Compliance checklist retrieved",
        data=ComplianceChecklistResponse(
            items=items,
            total=total,
            completed=completed,
            overdue=overdue,
            by_category=by_category
        )
    )


@router.get("/calendar", response_model=ApiResponse[ComplianceCalendarResponse])
async def get_compliance_calendar(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(..., ge=2020, le=2030),
    current_user: dict = Depends(get_current_user)
):
    """Get compliance calendar for a specific month."""
    # Get user's company
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("dueDate", ">=", f"{year}-{month:02d}-01")]
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("compliance_items", filters)
    
    events = []
    for doc in docs:
        due_date = doc.get("dueDate", "")
        if due_date and f"{year}-{month:02d}" in due_date:
            events.append(ComplianceEvent(
                id=doc.get("id"),
                title=doc.get("title", ""),
                date=due_date,
                type=doc.get("category", ""),
                status=doc.get("status", ""),
                priority="high" if doc.get("status") == "overdue" else "medium"
            ))
    
    # Group events by day
    events_by_day = {}
    for event in events:
        day = int(event.date.split("-")[2])
        if day not in events_by_day:
            events_by_day[day] = []
        events_by_day[day].append(event)
    
    return ApiResponse(
        success=True,
        message="Compliance calendar retrieved",
        data=ComplianceCalendarResponse(
            events=events,
            events_by_day=events_by_day,
            month=month,
            year=year
        )
    )


@router.get("/bocw/registrations", response_model=ApiResponse[PaginatedResponse[BocwRegistration]])
async def get_bocw_registrations(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get BOCW registrations."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("bocw_registrations", filters)
    items = [BocwRegistration(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="BOCW registrations retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/bocw/registrations", response_model=ApiResponse[BocwRegistration])
async def create_bocw_registration(
    data: BocwRegistrationCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create new BOCW registration."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    registration_data = data.model_dump()
    registration_data.update({
        "companyId": company_id,
        "userId": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("bocw_registrations", registration_data)
    registration_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="BOCW registration created",
        data=BocwRegistration(**registration_data)
    )


@router.get("/bocw/cess-calculations", response_model=ApiResponse[PaginatedResponse[BocwCessCalculation]])
async def get_bocw_cess_calculations(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get BOCW cess calculations."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    
    docs = firebase.query_documents("bocw_cess_calculations", filters)
    items = [BocwCessCalculation(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="BOCW cess calculations retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/bocw/cess-calculations", response_model=ApiResponse[BocwCessCalculation])
async def create_bocw_cess_calculation(
    data: BocwCessCalculationCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create BOCW cess calculation."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    # Use Gemini AI to validate calculation
    ai_result = await gemini_service.calculate_bocw_cess(
        data.worker_count,
        data.wages_paid
    )
    
    cess_data = data.model_dump()
    cess_data.update({
        "companyId": company_id,
        "userId": current_user["uid"],
        "cess_amount": ai_result.get("cess_amount", data.wages_paid * 0.01),
        "breakdown": ai_result.get("breakdown", {}),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("bocw_cess_calculations", cess_data)
    cess_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="BOCW cess calculation created",
        data=BocwCessCalculation(**cess_data)
    )


@router.get("/clra/registrations", response_model=ApiResponse[PaginatedResponse[ClraRegistration]])
async def get_clra_registrations(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get CLRA registrations."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("clra_registrations", filters)
    items = [ClraRegistration(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="CLRA registrations retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/clra/registrations", response_model=ApiResponse[ClraRegistration])
async def create_clra_registration(
    data: ClraRegistrationCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create new CLRA registration."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    registration_data = data.model_dump()
    registration_data.update({
        "companyId": company_id,
        "userId": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("clra_registrations", registration_data)
    registration_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="CLRA registration created",
        data=ClraRegistration(**registration_data)
    )