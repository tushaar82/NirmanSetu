"""CLRA (Contract Labour Regulation and Abolition) router for statutory forms."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime, timedelta
from app.models.common import ApiResponse, PaginatedResponse
from app.models.clra import (
    FormXVI_MusterRoll, FormXVII_WagesRegister, FormXVIII_CombinedRegister,
    FormV_ContractorLicense, FormXV_ServiceCertificate, CLRAComplianceStatus,
    CreateMusterRollDTO, CreateWagesRegisterDTO, CreateServiceCertificateDTO,
    MusterRollWorkerEntry, AttendanceEntry, WageEntry, WageDeductions
)
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService
import uuid
import calendar

router = APIRouter(prefix="/clra", tags=["clra"])
firebase = FirebaseService()


# ==================== FORM XVI - MUSTER ROLL API ====================

@router.get("/muster-rolls", response_model=ApiResponse[PaginatedResponse[FormXVI_MusterRoll]])
async def get_muster_rolls(
    project_id: Optional[str] = Query(None),
    contractor_id: Optional[str] = Query(None),
    month_year: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all muster rolls for a project/contractor."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if contractor_id:
        filters.append(("contractorId", "==", contractor_id))
    if month_year:
        filters.append(("monthYear", "==", month_year))
    
    docs = firebase.query_documents("clra_muster_rolls", filters, order_by="monthYear")
    items = [FormXVI_MusterRoll(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Muster rolls retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/muster-rolls/{muster_roll_id}", response_model=ApiResponse[FormXVI_MusterRoll])
async def get_muster_roll_by_id(
    muster_roll_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get muster roll by ID."""
    doc = firebase.get_document("clra_muster_rolls", muster_roll_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Muster roll not found")
    
    return ApiResponse(
        success=True,
        message="Muster roll retrieved",
        data=FormXVI_MusterRoll(**doc)
    )


@router.get("/muster-rolls/month", response_model=ApiResponse[FormXVI_MusterRoll])
async def get_muster_roll_by_month(
    project_id: str = Query(...),
    contractor_id: str = Query(...),
    month_year: str = Query(...),
    current_user: dict = Depends(get_current_user)
):
    """Get muster roll for specific month."""
    filters = [
        ("projectId", "==", project_id),
        ("contractorId", "==", contractor_id),
        ("monthYear", "==", month_year)
    ]
    docs = firebase.query_documents("clra_muster_rolls", filters)
    
    if not docs:
        raise HTTPException(status_code=404, detail="Muster roll not found for this month")
    
    return ApiResponse(
        success=True,
        message="Muster roll retrieved",
        data=FormXVI_MusterRoll(**docs[0])
    )


@router.post("/muster-rolls", response_model=ApiResponse[FormXVI_MusterRoll])
async def create_muster_roll(
    data: CreateMusterRollDTO,
    current_user: dict = Depends(get_current_user)
):
    """Create new muster roll."""
    # Get project and contractor details
    project = firebase.get_document("projects", data.projectId)
    contractor = firebase.get_document("contractors", data.contractorId)
    
    # Get workers for this contractor and project
    worker_filters = [
        ("projectId", "==", data.projectId),
        ("contractorId", "==", data.contractorId)
    ]
    workers = firebase.query_documents("workers", worker_filters)
    
    # Create worker entries with empty attendance
    year, month = map(int, data.monthYear.split('-'))
    days_in_month = calendar.monthrange(year, month)[1]
    
    worker_entries = []
    for worker in workers:
        attendance = [
            AttendanceEntry(day=day, status="absent", overtimeHours=0)
            for day in range(1, days_in_month + 1)
        ]
        
        entry = MusterRollWorkerEntry(
            workerId=worker.get("id"),
            workerName=worker.get("name", "Unknown"),
            fatherName=worker.get("fatherName", "Unknown"),
            gender=worker.get("gender", "male"),
            age=worker.get("age", 0),
            natureOfWork=worker.get("designation", "Unskilled"),
            attendance=attendance,
            totalDaysPresent=0,
            totalDaysAbsent=days_in_month,
            restDays=0,
            leaveDays=0,
            totalOvertimeHours=0
        )
        worker_entries.append(entry)
    
    muster_roll = FormXVI_MusterRoll(
        id=str(uuid.uuid4()),
        projectId=data.projectId,
        contractorId=data.contractorId,
        contractorName=contractor.get("name", "Unknown") if contractor else "Unknown",
        monthYear=data.monthYear,
        establishmentName=project.get("name", "Unknown") if project else "Unknown",
        establishmentAddress=project.get("location", {}).get("address", "Unknown") if project else "Unknown",
        principalEmployer=project.get("companyId", "Unknown") if project else "Unknown",
        workers=worker_entries,
        isDisplayed=False,
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("clra_muster_rolls", muster_roll.model_dump())
    muster_roll.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Muster roll created successfully",
        data=muster_roll
    )


@router.patch("/muster-rolls/{muster_roll_id}/attendance", response_model=ApiResponse[FormXVI_MusterRoll])
async def update_attendance(
    muster_roll_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update muster roll attendance."""
    doc = firebase.get_document("clra_muster_rolls", muster_roll_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Muster roll not found")
    
    attendance_data = data.get("attendance", [])
    workers = doc.get("workers", [])
    
    # Update attendance for each worker
    for update in attendance_data:
        worker_id = update.get("workerId")
        day = update.get("day")
        status = update.get("status")
        overtime = update.get("overtimeHours", 0)
        
        for worker in workers:
            if worker.get("workerId") == worker_id:
                for att in worker.get("attendance", []):
                    if att.get("day") == day:
                        att["status"] = status
                        att["overtimeHours"] = overtime
                
                # Recalculate totals
                present = sum(1 for a in worker.get("attendance", []) if a.get("status") == "present")
                rest = sum(1 for a in worker.get("attendance", []) if a.get("status") == "rest")
                leave = sum(1 for a in worker.get("attendance", []) if a.get("status") == "leave")
                ot = sum(a.get("overtimeHours", 0) for a in worker.get("attendance", []))
                
                worker["totalDaysPresent"] = present
                worker["totalDaysAbsent"] = len(worker.get("attendance", [])) - present - rest - leave
                worker["restDays"] = rest
                worker["leaveDays"] = leave
                worker["totalOvertimeHours"] = ot
    
    updates = {
        "workers": workers,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_muster_rolls", muster_roll_id, updates)
    
    return ApiResponse(
        success=True,
        message="Attendance updated",
        data=FormXVI_MusterRoll(**{**doc, **updates})
    )


@router.patch("/muster-rolls/{muster_roll_id}/display", response_model=ApiResponse[FormXVI_MusterRoll])
async def mark_as_displayed(
    muster_roll_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Mark muster roll as displayed at site."""
    doc = firebase.get_document("clra_muster_rolls", muster_roll_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Muster roll not found")
    
    updates = {
        "isDisplayed": True,
        "displayedFrom": data.get("displayedFrom"),
        "displayedUntil": data.get("displayedUntil"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_muster_rolls", muster_roll_id, updates)
    
    return ApiResponse(
        success=True,
        message="Display status updated",
        data=FormXVI_MusterRoll(**{**doc, **updates})
    )


@router.post("/muster-rolls/{muster_roll_id}/generate-pdf")
async def generate_muster_roll_pdf(
    muster_roll_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Generate PDF for muster roll."""
    doc = firebase.get_document("clra_muster_rolls", muster_roll_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Muster roll not found")
    
    # In real implementation, would generate PDF and return URL
    pdf_url = f"/downloads/muster-rolls/{muster_roll_id}.pdf"
    
    return ApiResponse(
        success=True,
        message="PDF generated",
        data={"pdfUrl": pdf_url}
    )


@router.get("/workers/{worker_id}/attendance")
async def get_worker_attendance(
    worker_id: str,
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get attendance summary for a worker."""
    # Get all muster rolls for this worker
    filters = []
    docs = firebase.query_documents("clra_muster_rolls", filters)
    
    total_days = 0
    days_present = 0
    days_absent = 0
    rest_days = 0
    leave_days = 0
    overtime_hours = 0
    monthly_breakdown = []
    
    for doc in docs:
        for worker in doc.get("workers", []):
            if worker.get("workerId") == worker_id:
                month_year = doc.get("monthYear", "")
                total_days += len(worker.get("attendance", []))
                days_present += worker.get("totalDaysPresent", 0)
                days_absent += worker.get("totalDaysAbsent", 0)
                rest_days += worker.get("restDays", 0)
                leave_days += worker.get("leaveDays", 0)
                overtime_hours += worker.get("totalOvertimeHours", 0)
                
                monthly_breakdown.append({
                    "monthYear": month_year,
                    "daysPresent": worker.get("totalDaysPresent", 0),
                    "daysAbsent": worker.get("totalDaysAbsent", 0),
                    "overtimeHours": worker.get("totalOvertimeHours", 0)
                })
    
    return ApiResponse(
        success=True,
        message="Attendance summary retrieved",
        data={
            "totalDays": total_days,
            "daysPresent": days_present,
            "daysAbsent": days_absent,
            "restDays": rest_days,
            "leaveDays": leave_days,
            "overtimeHours": overtime_hours,
            "monthlyBreakdown": monthly_breakdown
        }
    )


# ==================== FORM XVII - WAGES REGISTER API ====================

@router.get("/wages-registers", response_model=ApiResponse[PaginatedResponse[FormXVII_WagesRegister]])
async def get_wages_registers(
    project_id: Optional[str] = Query(None),
    contractor_id: Optional[str] = Query(None),
    period: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all wages registers."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if contractor_id:
        filters.append(("contractorId", "==", contractor_id))
    if period:
        filters.append(("periodFrom", "<=", period))
        filters.append(("periodTo", ">=", period))
    
    docs = firebase.query_documents("clra_wages_registers", filters, order_by="periodFrom")
    items = [FormXVII_WagesRegister(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Wages registers retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/wages-registers/{register_id}", response_model=ApiResponse[FormXVII_WagesRegister])
async def get_wages_register_by_id(
    register_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get wages register by ID."""
    doc = firebase.get_document("clra_wages_registers", register_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Wages register not found")
    
    return ApiResponse(
        success=True,
        message="Wages register retrieved",
        data=FormXVII_WagesRegister(**doc)
    )


@router.get("/wages-registers/period", response_model=ApiResponse[FormXVII_WagesRegister])
async def get_wages_register_by_period(
    project_id: str = Query(...),
    contractor_id: str = Query(...),
    from_date: str = Query(...),
    to_date: str = Query(...),
    current_user: dict = Depends(get_current_user)
):
    """Get wages register for specific period."""
    filters = [
        ("projectId", "==", project_id),
        ("contractorId", "==", contractor_id),
        ("periodFrom", "==", from_date)
    ]
    docs = firebase.query_documents("clra_wages_registers", filters)
    
    if not docs:
        raise HTTPException(status_code=404, detail="Wages register not found for this period")
    
    return ApiResponse(
        success=True,
        message="Wages register retrieved",
        data=FormXVII_WagesRegister(**docs[0])
    )


@router.post("/wages-registers", response_model=ApiResponse[FormXVII_WagesRegister])
async def create_wages_register(
    data: CreateWagesRegisterDTO,
    current_user: dict = Depends(get_current_user)
):
    """Create new wages register."""
    project = firebase.get_document("projects", data.projectId)
    contractor = firebase.get_document("contractors", data.contractorId)
    
    register = FormXVII_WagesRegister(
        id=str(uuid.uuid4()),
        projectId=data.projectId,
        contractorId=data.contractorId,
        contractorName=contractor.get("name", "Unknown") if contractor else "Unknown",
        periodFrom=data.periodFrom,
        periodTo=data.periodTo,
        establishmentName=project.get("name", "Unknown") if project else "Unknown",
        establishmentAddress=project.get("location", {}).get("address", "Unknown") if project else "Unknown",
        principalEmployer=project.get("companyId", "Unknown") if project else "Unknown",
        entries=[],
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("clra_wages_registers", register.model_dump())
    register.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Wages register created",
        data=register
    )


@router.post("/wages-registers/{register_id}/calculate", response_model=ApiResponse[FormXVII_WagesRegister])
async def calculate_wages(
    register_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Calculate wages from attendance data."""
    doc = firebase.get_document("clra_wages_registers", register_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Wages register not found")
    
    # Get muster roll for this period
    muster_filters = [
        ("projectId", "==", doc.get("projectId")),
        ("contractorId", "==", doc.get("contractorId"))
    ]
    muster_docs = firebase.query_documents("clra_muster_rolls", muster_filters)
    
    basic_rate = data.get("basicWageRate", 400)
    da_rate = data.get("dearnessAllowanceRate", 50)
    ot_rate = data.get("overtimeRate", 50)
    
    entries = []
    for muster in muster_docs:
        for worker in muster.get("workers", []):
            days_present = worker.get("totalDaysPresent", 0)
            ot_hours = worker.get("totalOvertimeHours", 0)
            
            basic_wages = days_present * basic_rate
            da = days_present * da_rate
            ot_earnings = ot_hours * ot_rate
            total_earnings = basic_wages + da + ot_earnings
            
            # Calculate deductions
            pf = min(basic_wages * 0.12, 1800)  # PF at 12% capped
            esi = min(total_earnings * 0.0075, 100)  # ESI at 0.75% capped
            total_deductions = pf + esi
            
            entry = WageEntry(
                entryId=str(uuid.uuid4()),
                workerId=worker.get("workerId"),
                workerName=worker.get("workerName"),
                fatherName=worker.get("fatherName"),
                daysWorked=days_present,
                daysPaid=days_present,
                basicWages=basic_wages,
                dearnessAllowance=da,
                overtimeEarnings=ot_earnings,
                otherAllowances=0,
                totalEarnings=total_earnings,
                deductions=WageDeductions(pf=pf, esi=esi),
                totalDeductions=total_deductions,
                netWagesPaid=total_earnings - total_deductions
            )
            entries.append(entry)
    
    updates = {
        "entries": [e.model_dump() for e in entries],
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_wages_registers", register_id, updates)
    
    return ApiResponse(
        success=True,
        message="Wages calculated",
        data=FormXVII_WagesRegister(**{**doc, **updates})
    )


@router.patch("/wages-registers/{register_id}/entries/{entry_id}", response_model=ApiResponse[FormXVII_WagesRegister])
async def update_wage_entry(
    register_id: str,
    entry_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update wage entry with deductions."""
    doc = firebase.get_document("clra_wages_registers", register_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Wages register not found")
    
    entries = doc.get("entries", [])
    for entry in entries:
        if entry.get("entryId") == entry_id:
            if "basicWages" in data:
                entry["basicWages"] = data["basicWages"]
            if "dearnessAllowance" in data:
                entry["dearnessAllowance"] = data["dearnessAllowance"]
            if "overtimeEarnings" in data:
                entry["overtimeEarnings"] = data["overtimeEarnings"]
            if "otherAllowances" in data:
                entry["otherAllowances"] = data["otherAllowances"]
            if "deductions" in data:
                entry["deductions"].update(data["deductions"])
            if "netWagesPaid" in data:
                entry["netWagesPaid"] = data["netWagesPaid"]
            if "signatureOrThumbImpression" in data:
                entry["signatureOrThumbImpression"] = data["signatureOrThumbImpression"]
            
            # Recalculate totals
            deductions = entry.get("deductions", {})
            entry["totalDeductions"] = sum([
                deductions.get("pf", 0),
                deductions.get("esi", 0),
                deductions.get("advance", 0),
                deductions.get("fines", 0),
                deductions.get("damageOrLoss", 0),
                deductions.get("other", 0)
            ])
    
    updates = {
        "entries": entries,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_wages_registers", register_id, updates)
    
    return ApiResponse(
        success=True,
        message="Wage entry updated",
        data=FormXVII_WagesRegister(**{**doc, **updates})
    )


@router.patch("/wages-registers/{register_id}/entries/{entry_id}/payment", response_model=ApiResponse[FormXVII_WagesRegister])
async def record_payment(
    register_id: str,
    entry_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Record payment acknowledgment."""
    doc = firebase.get_document("clra_wages_registers", register_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Wages register not found")
    
    entries = doc.get("entries", [])
    for entry in entries:
        if entry.get("entryId") == entry_id:
            entry["dateOfPayment"] = data.get("dateOfPayment")
            entry["paymentMode"] = data.get("paymentMode")
            entry["signatureOrThumbImpression"] = data.get("signatureOrThumbImpression")
    
    updates = {
        "entries": entries,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_wages_registers", register_id, updates)
    
    return ApiResponse(
        success=True,
        message="Payment recorded",
        data=FormXVII_WagesRegister(**{**doc, **updates})
    )


@router.post("/wages-registers/{register_id}/generate-pdf")
async def generate_wages_register_pdf(
    register_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Generate PDF for wages register."""
    doc = firebase.get_document("clra_wages_registers", register_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Wages register not found")
    
    pdf_url = f"/downloads/wages-registers/{register_id}.pdf"
    
    return ApiResponse(
        success=True,
        message="PDF generated",
        data={"pdfUrl": pdf_url}
    )


# ==================== FORM V - CONTRACTOR LICENSE API ====================

@router.get("/licenses", response_model=ApiResponse[PaginatedResponse[FormV_ContractorLicense]])
async def get_contractor_licenses(
    project_id: Optional[str] = Query(None),
    contractor_id: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all contractor licenses."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if contractor_id:
        filters.append(("contractorId", "==", contractor_id))
    
    docs = firebase.query_documents("clra_contractor_licenses", filters)
    items = [FormV_ContractorLicense(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Licenses retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/licenses/{license_id}", response_model=ApiResponse[FormV_ContractorLicense])
async def get_license_by_id(
    license_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get license by ID."""
    doc = firebase.get_document("clra_contractor_licenses", license_id)
    if not doc:
        raise HTTPException(status_code=404, detail="License not found")
    
    return ApiResponse(
        success=True,
        message="License retrieved",
        data=FormV_ContractorLicense(**doc)
    )


@router.post("/licenses", response_model=ApiResponse[FormV_ContractorLicense])
async def create_contractor_license(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create contractor license (Form V)."""
    project = firebase.get_document("projects", data.get("projectId"))
    contractor = firebase.get_document("contractors", data.get("contractorId"))
    
    license = FormV_ContractorLicense(
        id=str(uuid.uuid4()),
        projectId=data.get("projectId"),
        contractorId=data.get("contractorId"),
        contractorName=contractor.get("name", "Unknown") if contractor else data.get("contractorName"),
        licenseNumber=data.get("licenseNumber", f"CLRA/{datetime.now().year}/{str(uuid.uuid4())[:6].upper()}"),
        certificateValidFrom=data.get("certificateValidFrom"),
        certificateValidTo=data.get("certificateValidTo"),
        maxWorkersAllowed=data.get("maxWorkersAllowed", 50),
        natureOfWork=data.get("natureOfWork", "Construction"),
        locationOfWork=data.get("locationOfWork", ""),
        principalEmployer=project.get("companyId", "") if project else data.get("principalEmployer"),
        principalEmployerAddress=project.get("location", {}).get("address", "") if project else "",
        feePaid=data.get("feePaid", 0),
        securityDeposit=data.get("securityDeposit", 0),
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("clra_contractor_licenses", license.model_dump())
    license.id = doc_id
    
    return ApiResponse(
        success=True,
        message="License created",
        data=license
    )


@router.post("/licenses/{license_id}/renew", response_model=ApiResponse[FormV_ContractorLicense])
async def renew_license(
    license_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Renew contractor license."""
    doc = firebase.get_document("clra_contractor_licenses", license_id)
    if not doc:
        raise HTTPException(status_code=404, detail="License not found")
    
    # Add current details to renewal history
    renewal_history = doc.get("renewalHistory", [])
    renewal_history.append({
        "licenseNumber": doc.get("licenseNumber"),
        "validFrom": doc.get("certificateValidFrom"),
        "validTo": doc.get("certificateValidTo"),
        "renewedAt": datetime.now().isoformat()
    })
    
    updates = {
        "licenseNumber": data.get("licenseNumber"),
        "certificateValidFrom": data.get("certificateValidFrom"),
        "certificateValidTo": data.get("certificateValidTo"),
        "renewalHistory": renewal_history,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("clra_contractor_licenses", license_id, updates)
    
    return ApiResponse(
        success=True,
        message="License renewed",
        data=FormV_ContractorLicense(**{**doc, **updates})
    )


@router.post("/licenses/{license_id}/generate-pdf")
async def generate_license_pdf(
    license_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Generate PDF for Form V."""
    doc = firebase.get_document("clra_contractor_licenses", license_id)
    if not doc:
        raise HTTPException(status_code=404, detail="License not found")
    
    pdf_url = f"/downloads/licenses/{license_id}.pdf"
    
    return ApiResponse(
        success=True,
        message="PDF generated",
        data={"pdfUrl": pdf_url}
    )


# ==================== FORM XV - SERVICE CERTIFICATE API ====================

@router.get("/service-certificates", response_model=ApiResponse[PaginatedResponse[FormXV_ServiceCertificate]])
async def get_service_certificates(
    worker_id: Optional[str] = Query(None),
    project_id: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all service certificates."""
    filters = []
    if worker_id:
        filters.append(("workerId", "==", worker_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    
    docs = firebase.query_documents("clra_service_certificates", filters)
    items = [FormXV_ServiceCertificate(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Service certificates retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/service-certificates/{certificate_id}", response_model=ApiResponse[FormXV_ServiceCertificate])
async def get_service_certificate_by_id(
    certificate_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get service certificate by ID."""
    doc = firebase.get_document("clra_service_certificates", certificate_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    return ApiResponse(
        success=True,
        message="Service certificate retrieved",
        data=FormXV_ServiceCertificate(**doc)
    )


@router.post("/service-certificates", response_model=ApiResponse[FormXV_ServiceCertificate])
async def create_service_certificate(
    data: CreateServiceCertificateDTO,
    current_user: dict = Depends(get_current_user)
):
    """Create service certificate."""
    worker = firebase.get_document("workers", data.workerId)
    project = firebase.get_document("projects", data.projectId)
    contractor = firebase.get_document("contractors", data.contractorId)
    
    # Calculate total days worked from attendance
    muster_filters = [
        ("projectId", "==", data.projectId)
    ]
    muster_docs = firebase.query_documents("clra_muster_rolls", muster_filters)
    
    total_days = 0
    for muster in muster_docs:
        for w in muster.get("workers", []):
            if w.get("workerId") == data.workerId:
                total_days += w.get("totalDaysPresent", 0)
    
    # Get last drawn wages from wages register
    wages_filters = [
        ("projectId", "==", data.projectId),
        ("contractorId", "==", data.contractorId)
    ]
    wages_docs = firebase.query_documents("clra_wages_registers", wages_filters)
    last_wages = 0
    for reg in wages_docs:
        for entry in reg.get("entries", []):
            if entry.get("workerId") == data.workerId:
                last_wages = entry.get("netWagesPaid", 0)
    
    certificate = FormXV_ServiceCertificate(
        id=str(uuid.uuid4()),
        workerId=data.workerId,
        workerName=worker.get("name", "Unknown") if worker else "Unknown",
        fatherName=worker.get("fatherName", "Unknown") if worker else "Unknown",
        projectId=data.projectId,
        contractorId=data.contractorId,
        natureOfWork=worker.get("designation", "Construction") if worker else "Construction",
        workLocation=project.get("location", {}).get("address", "") if project else "",
        periodFrom=data.periodFrom,
        periodTo=data.periodTo,
        totalDaysWorked=total_days,
        averageDailyWages=last_wages / max(total_days, 1),
        lastDrawnWages=last_wages,
        certificateDate=datetime.now().isoformat(),
        issuedBy=current_user.get("uid"),
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("clra_service_certificates", certificate.model_dump())
    certificate.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Service certificate created",
        data=certificate
    )


@router.post("/service-certificates/{certificate_id}/generate-pdf")
async def generate_service_certificate_pdf(
    certificate_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Generate PDF for service certificate."""
    doc = firebase.get_document("clra_service_certificates", certificate_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    pdf_url = f"/downloads/service-certificates/{certificate_id}.pdf"
    
    return ApiResponse(
        success=True,
        message="PDF generated",
        data={"pdfUrl": pdf_url}
    )
