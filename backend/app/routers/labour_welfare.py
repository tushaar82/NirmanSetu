"""Labour Welfare router for PF, ESI, wages and statutory benefits."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse, PaginatedResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/labour-welfare", tags=["labour-welfare"])
firebase = FirebaseService()


@router.get("/dashboard")
async def get_labour_welfare_dashboard(
    current_user: dict = Depends(get_current_user)
):
    """Get labour welfare dashboard summary."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    # Get all workers
    worker_filters = [("companyId", "==", company_id)] if company_id else []
    workers = firebase.query_documents("workers", worker_filters)
    
    total_workers = len(workers)
    pf_enrolled = sum(1 for w in workers if w.get("pfEnrolled", False))
    esi_enrolled = sum(1 for w in workers if w.get("esiEnrolled", False))
    
    # Get welfare expenses
    expense_filters = [("companyId", "==", company_id)] if company_id else []
    expenses = firebase.query_documents("welfare_expenses", expense_filters)
    total_welfare_spent = sum(e.get("amount", 0) for e in expenses)
    
    # Get facilities
    facility_filters = [("companyId", "==", company_id)] if company_id else []
    facilities = firebase.query_documents("welfare_facilities", facility_filters)
    
    return ApiResponse(
        success=True,
        message="Labour welfare dashboard retrieved",
        data={
            "totalWorkers": total_workers,
            "pfEnrolled": pf_enrolled,
            "esiEnrolled": esi_enrolled,
            "totalWelfareSpent": total_welfare_spent,
            "facilitiesCount": len(facilities),
            "complianceRate": round((pf_enrolled + esi_enrolled) / (total_workers * 2) * 100, 1) if total_workers > 0 else 0
        }
    )


@router.get("/pf-registrations")
async def get_pf_registrations(
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get PF registrations."""
    filters = []
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("pf_registrations", filters)
    
    return ApiResponse(
        success=True,
        message="PF registrations retrieved",
        data=docs
    )


@router.post("/pf-registrations")
async def create_pf_registration(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create PF registration."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    reg_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("pf_registrations", reg_data)
    reg_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="PF registration created",
        data=reg_data
    )


@router.get("/esi-registrations")
async def get_esi_registrations(
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get ESI registrations."""
    filters = []
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("esi_registrations", filters)
    
    return ApiResponse(
        success=True,
        message="ESI registrations retrieved",
        data=docs
    )


@router.post("/esi-registrations")
async def create_esi_registration(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create ESI registration."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    reg_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("esi_registrations", reg_data)
    reg_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="ESI registration created",
        data=reg_data
    )


@router.get("/wage-calculations")
async def get_wage_calculations(
    project_id: Optional[str] = Query(None),
    worker_id: Optional[str] = Query(None),
    month: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get wage calculations."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if worker_id:
        filters.append(("workerId", "==", worker_id))
    if month:
        filters.append(("month", "==", month))
    
    docs = firebase.query_documents("wage_calculations", filters)
    
    return ApiResponse(
        success=True,
        message="Wage calculations retrieved",
        data=docs
    )


@router.post("/wage-calculations")
async def create_wage_calculation(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create wage calculation."""
    # Get worker details for PF/ESI calculation
    worker = firebase.get_document("workers", data.get("workerId"))
    
    basic_salary = data.get("basicSalary", 0)
    
    # Calculate PF (12% employee, 12% employer)
    pf_employee = basic_salary * 0.12
    pf_employer = basic_salary * 0.12
    
    # Calculate ESI (0.75% employee, 3.25% employer) if salary <= 21000
    esi_employee = 0
    esi_employer = 0
    if basic_salary <= 21000:
        esi_employee = basic_salary * 0.0075
        esi_employer = basic_salary * 0.0325
    
    calc_data = {
        **data,
        "pfEmployeeContribution": round(pf_employee, 2),
        "pfEmployerContribution": round(pf_employer, 2),
        "esiEmployeeContribution": round(esi_employee, 2),
        "esiEmployerContribution": round(esi_employer, 2),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("wage_calculations", calc_data)
    calc_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Wage calculation created",
        data=calc_data
    )


@router.get("/welfare-facilities")
async def get_welfare_facilities(
    facility_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get welfare facilities."""
    filters = []
    if facility_type:
        filters.append(("type", "==", facility_type))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("welfare_facilities", filters)
    
    return ApiResponse(
        success=True,
        message="Welfare facilities retrieved",
        data=docs
    )


@router.post("/welfare-facilities")
async def create_welfare_facility(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create welfare facility record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    facility_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("welfare_facilities", facility_data)
    facility_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Welfare facility created",
        data=facility_data
    )