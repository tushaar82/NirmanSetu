"""BOCW (Building and Other Construction Workers) router for welfare cess and worker enrollment."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime, timedelta
from app.models.common import ApiResponse, PaginatedResponse
from app.models.bocw import (
    BocwCessInput, BocwCessCalculation, ApprovingAuthority, CessCalculationBreakdown,
    BocwWorkerEnrollment, BocwWelfareScheme, WorkerWelfareBenefit, NinetyDayCertificate,
    CreateBocwEnrollmentDTO, ApplyForWelfareBenefitDTO, Generate90DayCertificateDTO,
    WorkPeriod, BocwEligibility
)
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService
import uuid

router = APIRouter(prefix="/bocw", tags=["bocw"])
firebase = FirebaseService()


# ==================== BOCW CESS API ====================

@router.post("/cess-calculate", response_model=ApiResponse[BocwCessCalculation])
async def calculate_bocw_cess(
    data: BocwCessInput,
    current_user: dict = Depends(get_current_user)
):
    """Calculate BOCW welfare cess for a project."""
    # Calculate cess (1% of construction cost)
    cess_rate = 0.01
    cess_amount = data.constructionCost * cess_rate
    
    # Calculate penalty if overdue (2% per month)
    commencement = datetime.fromisoformat(data.commencementDate.replace('Z', '+00:00'))
    payment_deadline = commencement + timedelta(days=30)
    now = datetime.now()
    
    days_overdue = max(0, (now - payment_deadline).days)
    months_overdue = days_overdue // 30
    penalty = cess_amount * 0.02 * months_overdue if months_overdue > 0 else 0
    
    # Determine approving authority based on project details
    authority = ApprovingAuthority(
        type="municipal_corporation",
        name="Nashik Municipal Corporation",
        officer="Chief Engineer (Building)"
    )
    
    calculation = BocwCessCalculation(
        id=str(uuid.uuid4()),
        projectId=data.projectId,
        constructionCost=data.constructionCost,
        cessRate=cess_rate,
        cessAmount=cess_amount,
        penaltyForDelay=round(penalty, 2) if penalty > 0 else None,
        totalPayable=round(cess_amount + penalty, 2),
        paymentDeadline=payment_deadline.isoformat(),
        isOverdue=days_overdue > 0,
        daysOverdue=days_overdue,
        approvingAuthority=authority,
        calculationBreakdown=CessCalculationBreakdown(
            baseAmount=data.constructionCost,
            cessRate=cess_rate,
            cessAmount=cess_amount,
            penalty=round(penalty, 2),
            total=round(cess_amount + penalty, 2)
        ),
        createdAt=now.isoformat(),
        updatedAt=now.isoformat()
    )
    
    # Save calculation
    doc_id = firebase.create_document("bocw_cess_calculations", calculation.model_dump())
    calculation.id = doc_id
    
    return ApiResponse(
        success=True,
        message="BOCW cess calculated successfully",
        data=calculation
    )


@router.get("/projects/{project_id}/cess", response_model=ApiResponse[BocwCessCalculation])
async def get_project_cess(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get cess calculation for a project."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("bocw_cess_calculations", filters, order_by="createdAt")
    
    if not docs:
        raise HTTPException(status_code=404, detail="No cess calculation found for this project")
    
    return ApiResponse(
        success=True,
        message="Cess calculation retrieved",
        data=BocwCessCalculation(**docs[0])
    )


@router.post("/projects/{project_id}/cess/payment", response_model=ApiResponse[BocwCessCalculation])
async def record_cess_payment(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Record cess payment."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("bocw_cess_calculations", filters)
    
    if not docs:
        raise HTTPException(status_code=404, detail="No cess calculation found")
    
    doc_id = docs[0]["id"]
    updates = {
        "status": "paid",
        "paymentDate": data.get("paymentDate", datetime.now().isoformat()),
        "challanNumber": data.get("challanNumber"),
        "approvingAuthority": data.get("approvingAuthority"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("bocw_cess_calculations", doc_id, updates)
    
    return ApiResponse(
        success=True,
        message="Payment recorded successfully",
        data=BocwCessCalculation(**{**docs[0], **updates, "id": doc_id})
    )


@router.get("/projects/{project_id}/cess/payments")
async def get_payment_history(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get cess payment history."""
    filters = [("projectId", "==", project_id), ("status", "==", "paid")]
    docs = firebase.query_documents("bocw_cess_calculations", filters, order_by="paymentDate")
    
    payments = [{
        "id": doc.get("id"),
        "amount": doc.get("cessAmount", 0),
        "paymentDate": doc.get("paymentDate"),
        "challanNumber": doc.get("challanNumber"),
        "status": doc.get("status"),
        "penaltyAmount": doc.get("penaltyForDelay", 0)
    } for doc in docs]
    
    return ApiResponse(
        success=True,
        message="Payment history retrieved",
        data=payments
    )


# ==================== BOCW ENROLLMENT API ====================

@router.get("/enrollments", response_model=ApiResponse[PaginatedResponse[BocwWorkerEnrollment]])
async def get_enrollments(
    project_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all BOCW enrollments."""
    filters = []
    if project_id:
        filters.append(("projectId", "==", project_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("bocw_enrollments", filters, order_by="createdAt")
    items = [BocwWorkerEnrollment(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Enrollments retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/enrollments/{enrollment_id}", response_model=ApiResponse[BocwWorkerEnrollment])
async def get_enrollment_by_id(
    enrollment_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get enrollment by ID."""
    doc = firebase.get_document("bocw_enrollments", enrollment_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    return ApiResponse(
        success=True,
        message="Enrollment retrieved",
        data=BocwWorkerEnrollment(**doc)
    )


@router.get("/enrollments/worker/{worker_id}", response_model=ApiResponse[BocwWorkerEnrollment])
async def get_enrollment_by_worker(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get enrollment by worker ID."""
    filters = [("workerId", "==", worker_id)]
    docs = firebase.query_documents("bocw_enrollments", filters)
    
    if not docs:
        raise HTTPException(status_code=404, detail="No enrollment found for this worker")
    
    return ApiResponse(
        success=True,
        message="Enrollment retrieved",
        data=BocwWorkerEnrollment(**docs[0])
    )


@router.post("/enrollments", response_model=ApiResponse[BocwWorkerEnrollment])
async def create_enrollment(
    data: CreateBocwEnrollmentDTO,
    current_user: dict = Depends(get_current_user)
):
    """Create new BOCW enrollment."""
    # Check worker's eligibility (90 days in last 12 months)
    # This is simplified - in real scenario, would query attendance data
    eligibility = BocwEligibility(
        daysWorkedInLast12Months=0,
        meets90DayRequirement=False,
        workHistory=[],
        certificateGenerated=False
    )
    
    enrollment = BocwWorkerEnrollment(
        id=str(uuid.uuid4()),
        workerId=data.workerId,
        projectId=data.projectId,
        enrollmentDate=data.enrollmentDate,
        status="pending",
        eligibility=eligibility,
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("bocw_enrollments", enrollment.model_dump())
    enrollment.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Enrollment created successfully",
        data=enrollment
    )


@router.patch("/enrollments/{enrollment_id}/status", response_model=ApiResponse[BocwWorkerEnrollment])
async def update_enrollment_status(
    enrollment_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update enrollment status."""
    doc = firebase.get_document("bocw_enrollments", enrollment_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    updates = {
        "status": data.get("status"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("bocw_enrollments", enrollment_id, updates)
    
    return ApiResponse(
        success=True,
        message="Status updated",
        data=BocwWorkerEnrollment(**{**doc, **updates})
    )


@router.get("/workers/{worker_id}/eligibility")
async def check_eligibility(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Check 90-day eligibility for a worker."""
    # Get worker's attendance data from last 12 months
    # This is simplified - would query from attendance system
    
    # Mock calculation
    days_worked = 0
    work_history = []
    
    filters = [("workerId", "==", worker_id)]
    attendance_docs = firebase.query_documents("attendance", filters)
    
    for doc in attendance_docs:
        days_worked += doc.get("daysPresent", 0)
        work_history.append({
            "projectId": doc.get("projectId"),
            "projectName": doc.get("projectName", "Unknown"),
            "daysWorked": doc.get("daysPresent", 0),
            "period": doc.get("period", "")
        })
    
    return ApiResponse(
        success=True,
        message="Eligibility checked",
        data={
            "eligible": days_worked >= 90,
            "daysWorkedInLast12Months": days_worked,
            "workHistory": work_history
        }
    )


@router.get("/enrollments/pending-certification")
async def get_pending_certification(
    project_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get workers pending 90-day certification."""
    filters = [("status", "==", "pending")]
    if project_id:
        filters.append(("projectId", "==", project_id))
    
    docs = firebase.query_documents("bocw_enrollments", filters)
    
    # Filter for those eligible but not certified
    pending = []
    for doc in docs:
        eligibility = doc.get("eligibility", {})
        if eligibility.get("meets90DayRequirement") and not eligibility.get("certificateGenerated"):
            pending.append(BocwWorkerEnrollment(**doc))
    
    return ApiResponse(
        success=True,
        message="Pending certifications retrieved",
        data=pending
    )


# ==================== WELFARE BENEFITS API ====================

@router.get("/schemes", response_model=ApiResponse[List[BocwWelfareScheme]])
async def get_welfare_schemes(
    current_user: dict = Depends(get_current_user)
):
    """Get all BOCW welfare schemes."""
    docs = firebase.query_documents("bocw_schemes", [("isActive", "==", True)])
    
    if not docs:
        # Return default schemes if none in database
        default_schemes = [
            BocwWelfareScheme(
                id="scheme-1",
                name="Health and Medical Benefit",
                description="Medical coverage for workers and families",
                schemeType="health",
                eligibilityCriteria=["90 days worked", "Active enrollment"],
                benefits={"coverageAmount": 50000, "familyCoverage": True},
                documentsRequired=["ID proof", "Address proof", "Medical records"]
            ),
            BocwWelfareScheme(
                id="scheme-2",
                name="Education Assistance",
                description="Financial assistance for children's education",
                schemeType="education",
                eligibilityCriteria=["90 days worked", "Children in school"],
                benefits={"annualAmount": 10000, "maxChildren": 2},
                documentsRequired=["School enrollment", "Fee receipts"]
            ),
            BocwWelfareScheme(
                id="scheme-3",
                name="Housing Scheme",
                description="Financial assistance for housing",
                schemeType="housing",
                eligibilityCriteria=["5 years in construction", "No pucca house"],
                benefits={"grantAmount": 100000},
                documentsRequired=["Land documents", "Income certificate"]
            )
        ]
        return ApiResponse(
            success=True,
            message="Welfare schemes retrieved",
            data=default_schemes
        )
    
    schemes = [BocwWelfareScheme(**doc) for doc in docs]
    return ApiResponse(
        success=True,
        message="Welfare schemes retrieved",
        data=schemes
    )


@router.get("/schemes/{scheme_id}", response_model=ApiResponse[BocwWelfareScheme])
async def get_scheme_by_id(
    scheme_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get scheme by ID."""
    doc = firebase.get_document("bocw_schemes", scheme_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Scheme not found")
    
    return ApiResponse(
        success=True,
        message="Scheme retrieved",
        data=BocwWelfareScheme(**doc)
    )


@router.get("/workers/{worker_id}/eligible-schemes")
async def get_eligible_schemes(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get eligible schemes for a worker."""
    # Get worker's enrollment status
    filters = [("workerId", "==", worker_id)]
    enrollment_docs = firebase.query_documents("bocw_enrollments", filters)
    
    if not enrollment_docs:
        return ApiResponse(
            success=True,
            message="Worker not enrolled in BOCW",
            data=[]
        )
    
    enrollment = enrollment_docs[0]
    eligibility = enrollment.get("eligibility", {})
    
    # Get all schemes and filter by eligibility
    all_schemes = await get_welfare_schemes(current_user)
    eligible = []
    
    for scheme in all_schemes.data:
        # Simplified eligibility check
        if eligibility.get("meets90DayRequirement", False):
            eligible.append(scheme)
    
    return ApiResponse(
        success=True,
        message="Eligible schemes retrieved",
        data=eligible
    )


@router.post("/benefits/apply", response_model=ApiResponse[WorkerWelfareBenefit])
async def apply_for_benefit(
    data: ApplyForWelfareBenefitDTO,
    current_user: dict = Depends(get_current_user)
):
    """Apply for a welfare benefit."""
    # Get scheme details
    scheme = firebase.get_document("bocw_schemes", data.schemeId)
    scheme_name = scheme.get("name", "Unknown") if scheme else "Unknown"
    
    benefit = WorkerWelfareBenefit(
        id=str(uuid.uuid4()),
        workerId=data.workerId,
        schemeId=data.schemeId,
        schemeName=scheme_name,
        applicationDate=datetime.now().isoformat(),
        status="pending",
        documentsSubmitted=data.documents if data.documents else [],
        amountApplied=data.amountApplied,
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("welfare_benefits", benefit.model_dump())
    benefit.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Benefit application submitted",
        data=benefit
    )


@router.get("/benefits/applications")
async def get_benefit_applications(
    worker_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    scheme_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get benefit applications."""
    filters = []
    if worker_id:
        filters.append(("workerId", "==", worker_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("welfare_benefits", filters, order_by="applicationDate")
    
    # Filter by scheme type if provided
    if scheme_type:
        filtered = []
        for doc in docs:
            scheme = firebase.get_document("bocw_schemes", doc.get("schemeId"))
            if scheme and scheme.get("schemeType") == scheme_type:
                filtered.append(doc)
        docs = filtered
    
    items = [WorkerWelfareBenefit(**doc) for doc in docs]
    
    return ApiResponse(
        success=True,
        message="Applications retrieved",
        data=PaginatedResponse(
            items=items,
            total=len(items),
            page=1,
            limit=len(items),
            total_pages=1
        )
    )


@router.get("/benefits/applications/{application_id}", response_model=ApiResponse[WorkerWelfareBenefit])
async def get_application_by_id(
    application_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get benefit application by ID."""
    doc = firebase.get_document("welfare_benefits", application_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return ApiResponse(
        success=True,
        message="Application retrieved",
        data=WorkerWelfareBenefit(**doc)
    )


@router.patch("/benefits/applications/{application_id}", response_model=ApiResponse[WorkerWelfareBenefit])
async def update_application_status(
    application_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update benefit application status."""
    doc = firebase.get_document("welfare_benefits", application_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Application not found")
    
    updates = {
        "status": data.get("status"),
        "remarks": data.get("remarks"),
        "disbursementDate": data.get("disbursementDate"),
        "bankReference": data.get("bankReference"),
        "updatedAt": datetime.now().isoformat()
    }
    
    # Update amounts based on status
    if data.get("status") == "approved":
        updates["amountApproved"] = data.get("amountApproved")
    elif data.get("status") == "disbursed":
        updates["amountDisbursed"] = data.get("amountDisbursed")
    
    firebase.update_document("welfare_benefits", application_id, updates)
    
    return ApiResponse(
        success=True,
        message="Application updated",
        data=WorkerWelfareBenefit(**{**doc, **updates})
    )


@router.get("/projects/{project_id}/benefits/statistics")
async def get_benefit_statistics(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get benefit statistics for a project."""
    # Get all workers in project
    enrollment_filters = [("projectId", "==", project_id)]
    enrollments = firebase.query_documents("bocw_enrollments", enrollment_filters)
    
    total_enrolled = len([e for e in enrollments if e.get("status") == "enrolled"])
    
    # Get applications for these workers
    total_applied = 0
    total_disbursed = 0
    total_amount = 0
    by_scheme = {}
    
    for enrollment in enrollments:
        worker_id = enrollment.get("workerId")
        benefit_filters = [("workerId", "==", worker_id)]
        benefits = firebase.query_documents("welfare_benefits", benefit_filters)
        
        for benefit in benefits:
            total_applied += 1
            if benefit.get("status") == "disbursed":
                total_disbursed += 1
                total_amount += benefit.get("amountDisbursed", 0)
            
            scheme_id = benefit.get("schemeId")
            if scheme_id not in by_scheme:
                scheme = firebase.get_document("bocw_schemes", scheme_id)
                by_scheme[scheme_id] = {
                    "name": scheme.get("name", "Unknown") if scheme else "Unknown",
                    "applied": 0,
                    "disbursed": 0,
                    "amount": 0
                }
            by_scheme[scheme_id]["applied"] += 1
            if benefit.get("status") == "disbursed":
                by_scheme[scheme_id]["disbursed"] += 1
                by_scheme[scheme_id]["amount"] += benefit.get("amountDisbursed", 0)
    
    return ApiResponse(
        success=True,
        message="Statistics retrieved",
        data={
            "totalEnrolled": total_enrolled,
            "totalBenefitsApplied": total_applied,
            "totalBenefitsDisbursed": total_disbursed,
            "totalAmountDisbursed": total_amount,
            "bySchemeType": by_scheme
        }
    )


# ==================== 90-DAY CERTIFICATE API ====================

@router.post("/certificates/90day", response_model=ApiResponse[NinetyDayCertificate])
async def generate_90day_certificate(
    data: Generate90DayCertificateDTO,
    current_user: dict = Depends(get_current_user)
):
    """Generate 90-day work certificate."""
    # Get worker details
    worker = firebase.get_document("workers", data.worker_id)
    project = firebase.get_document("projects", data.project_id)
    
    if not worker or not project:
        raise HTTPException(status_code=404, detail="Worker or project not found")
    
    # Get work history
    filters = [("workerId", "==", data.worker_id)]
    attendance_docs = firebase.query_documents("attendance", filters)
    
    work_periods = []
    total_days = 0
    for doc in attendance_docs:
        days = doc.get("daysPresent", 0)
        total_days += days
        work_periods.append(WorkPeriod(
            startDate=doc.get("startDate", ""),
            endDate=doc.get("endDate", ""),
            projectId=doc.get("projectId", ""),
            projectName=doc.get("projectName", "Unknown"),
            contractorId=doc.get("contractorId", ""),
            daysWorked=days
        ))
    
    certificate = NinetyDayCertificate(
        id=str(uuid.uuid4()),
        workerId=data.worker_id,
        workerName=worker.get("name", "Unknown"),
        projectId=data.project_id,
        projectName=project.get("name", "Unknown"),
        certificateNumber=f"BOCW/90D/{datetime.now().year}/{str(uuid.uuid4())[:8].upper()}",
        issueDate=datetime.now().isoformat(),
        validUntil=(datetime.now() + timedelta(days=365)).isoformat(),
        daysWorked=total_days,
        workPeriods=work_periods,
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    doc_id = firebase.create_document("bocw_certificates", certificate.model_dump())
    certificate.id = doc_id
    
    return ApiResponse(
        success=True,
        message="Certificate generated successfully",
        data=certificate
    )


@router.get("/workers/{worker_id}/certificates")
async def get_certificates_by_worker(
    worker_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get certificates for a worker."""
    filters = [("workerId", "==", worker_id)]
    docs = firebase.query_documents("bocw_certificates", filters, order_by="issueDate")
    
    certificates = [NinetyDayCertificate(**doc) for doc in docs]
    
    return ApiResponse(
        success=True,
        message="Certificates retrieved",
        data=certificates
    )


@router.get("/certificates/{certificate_id}", response_model=ApiResponse[NinetyDayCertificate])
async def get_certificate_by_id(
    certificate_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get certificate by ID."""
    doc = firebase.get_document("bocw_certificates", certificate_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    return ApiResponse(
        success=True,
        message="Certificate retrieved",
        data=NinetyDayCertificate(**doc)
    )


@router.get("/certificates/{certificate_id}/download")
async def download_certificate(
    certificate_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Download certificate PDF."""
    doc = firebase.get_document("bocw_certificates", certificate_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    # In a real implementation, would generate PDF and return URL
    pdf_url = doc.get("pdfPath", f"/downloads/certificates/{certificate_id}.pdf")
    
    return ApiResponse(
        success=True,
        message="PDF download ready",
        data={"pdfUrl": pdf_url}
    )


@router.post("/certificates/{certificate_id}/verify", response_model=ApiResponse[NinetyDayCertificate])
async def verify_certificate(
    certificate_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Verify certificate."""
    doc = firebase.get_document("bocw_certificates", certificate_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    updates = {
        "isVerified": True,
        "verifiedBy": current_user["uid"],
        "verifiedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("bocw_certificates", certificate_id, updates)
    
    return ApiResponse(
        success=True,
        message="Certificate verified",
        data=NinetyDayCertificate(**{**doc, **updates})
    )
