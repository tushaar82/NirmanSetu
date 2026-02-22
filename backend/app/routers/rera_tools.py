"""RERA Tools router for threshold calculator and Form 3 certification."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse, PaginatedResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/rera-tools", tags=["rera-tools"])
firebase = FirebaseService()


@router.post("/threshold-calculator")
async def calculate_threshold(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Calculate RERA registration threshold."""
    # Use Gemini AI for threshold analysis
    ai_result = await gemini_service.check_rera_threshold(data)
    
    # Save calculation history
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    calculation = {
        "companyId": company_id,
        "input": data,
        "result": ai_result,
        "calculatedBy": current_user["uid"],
        "calculatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("rera_threshold_calculations", calculation)
    
    return ApiResponse(
        success=True,
        message="Threshold calculated",
        data=ai_result
    )


@router.get("/threshold-history/{company_id}")
async def get_threshold_history(
    company_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get threshold calculation history."""
    filters = [("companyId", "==", company_id)]
    docs = firebase.query_documents("rera_threshold_calculations", filters)
    
    results = [doc.get("result", {}) for doc in docs]
    
    return ApiResponse(
        success=True,
        message="Threshold history retrieved",
        data=results
    )


@router.get("/projects/{project_id}/form3")
async def get_form3_certifications(
    project_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    """Get all Form 3 certifications for a project."""
    filters = [("projectId", "==", project_id)]
    docs = firebase.query_documents("form3_certifications", filters)
    
    total = len(docs)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated = docs[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Form 3 certifications retrieved",
        data=PaginatedResponse(
            items=paginated,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/form3/{certification_id}")
async def get_form3_certification(
    certification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a single Form 3 certification."""
    doc = firebase.get_document("form3_certifications", certification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certification not found")
    
    return ApiResponse(
        success=True,
        message="Form 3 certification retrieved",
        data=doc
    )


@router.get("/projects/{project_id}/form3/quarter")
async def get_form3_by_quarter(
    project_id: str,
    quarter: int = Query(..., ge=1, le=4),
    year: int = Query(...),
    current_user: dict = Depends(get_current_user)
):
    """Get Form 3 certification for a specific quarter."""
    filters = [
        ("projectId", "==", project_id),
        ("quarter", "==", quarter),
        ("year", "==", year)
    ]
    docs = firebase.query_documents("form3_certifications", filters)
    
    if not docs:
        raise HTTPException(status_code=404, detail="Certification not found for this quarter")
    
    return ApiResponse(
        success=True,
        message="Form 3 certification retrieved",
        data=docs[0]
    )


@router.post("/form3")
async def create_form3_certification(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create a new Form 3 certification."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    cert_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "draft",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("form3_certifications", cert_data)
    cert_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Form 3 certification created",
        data=cert_data
    )


@router.patch("/form3/{certification_id}")
async def update_form3_certification(
    certification_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update a Form 3 certification."""
    doc = firebase.get_document("form3_certifications", certification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certification not found")
    
    updates = {
        **data,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("form3_certifications", certification_id, updates)
    
    return ApiResponse(
        success=True,
        message="Form 3 certification updated",
        data={**doc, **updates}
    )


@router.post("/form3/{certification_id}/submit")
async def submit_form3_for_verification(
    certification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Submit Form 3 for CA verification."""
    doc = firebase.get_document("form3_certifications", certification_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Certification not found")
    
    updates = {
        "status": "submitted",
        "submittedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("form3_certifications", certification_id, updates)
    
    return ApiResponse(
        success=True,
        message="Form 3 submitted for verification",
        data={**doc, **updates}
    )


@router.get("/projects/{project_id}/form3/{certification_id}")
async def get_form3_certification(
    project_id: str,
    certification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific Form 3 certification."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    doc = firebase.get_document("form3_certifications", certification_id)
    if not doc or doc.get("projectId") != project_id:
        raise HTTPException(status_code=404, detail="Certification not found")

    return ApiResponse(
        success=True,
        message="Form 3 certification retrieved",
        data=doc
    )


@router.delete("/projects/{project_id}/form3/{certification_id}")
async def delete_form3_certification(
    project_id: str,
    certification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a Form 3 certification (draft only)."""
    doc = firebase.get_document("form3_certifications", certification_id)
    if not doc or doc.get("projectId") != project_id:
        raise HTTPException(status_code=404, detail="Certification not found")

    if doc.get("status") != "draft":
        raise HTTPException(status_code=400, detail="Only draft certifications can be deleted")

    firebase.delete_document("form3_certifications", certification_id)

    return ApiResponse(
        success=True,
        message="Form 3 certification deleted"
    )


@router.get("/projects/{project_id}/escrow-balance")
async def get_project_escrow_balance(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get escrow account balance for RERA compliance."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Get escrow account
    escrow_filters = [("projectId", "==", project_id)]
    escrow_accounts = firebase.query_documents("escrow_accounts", escrow_filters)

    if not escrow_accounts:
        return ApiResponse(
            success=True,
            message="No escrow account found",
            data={
                "projectId": project_id,
                "balance": 0,
                "minimumRequired": 0,
                "compliant": False
            }
        )

    escrow = escrow_accounts[0]
    balance = escrow.get("balance", 0)

    # Calculate minimum required (typically 70% of project cost for RERA)
    project_cost = project.get("totalCost", 0)
    min_required = project_cost * 0.70

    return ApiResponse(
        success=True,
        message="Escrow balance retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "accountNumber": escrow.get("accountNumber"),
            "balance": round(balance, 2),
            "minimumRequired": round(min_required, 2),
            "compliant": balance >= min_required,
            "shortfall": round(max(0, min_required - balance), 2) if balance < min_required else 0
        }
    )


@router.get("/projects/{project_id}/rera-compliance-status")
async def get_rera_compliance_status(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get RERA compliance status for a project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check RERA registration
    rera_filters = [("projectId", "==", project_id)]
    rera_filings = firebase.query_documents("rera_filings", rera_filters)
    is_registered = len(rera_filings) > 0 and any(
        f.get("status") == "approved" for f in rera_filings
    )

    # Check Form 3 submissions
    form3_filters = [("projectId", "==", project_id)]
    form3_certs = firebase.query_documents("form3_certifications", form3_filters)
    has_form3 = len(form3_certs) > 0

    # Check quarterly returns
    quarterly_filters = [("projectId", "==", project_id), ("type", "==", "quarterly")]
    quarterly_returns = firebase.query_documents("rera_returns", quarterly_filters)
    quarterly_compliant = len(quarterly_returns) > 0

    # Check escrow compliance
    escrow_filters = [("projectId", "==", project_id)]
    escrow_accounts = firebase.query_documents("escrow_accounts", escrow_filters)
    escrow_compliant = False
    if escrow_accounts:
        balance = escrow_accounts[0].get("balance", 0)
        project_cost = project.get("totalCost", 0)
        escrow_compliant = balance >= project_cost * 0.70

    # Calculate overall compliance
    compliance_items = [
        ("rera_registration", is_registered, "RERA Registration"),
        ("form3_submission", has_form3, "Form 3 Certification"),
        ("quarterly_returns", quarterly_compliant, "Quarterly Returns"),
        ("escrow_maintenance", escrow_compliant, "Escrow Account Maintenance")
    ]

    compliant_count = sum(1 for _, status, _ in compliance_items if status)
    total_count = len(compliance_items)

    return ApiResponse(
        success=True,
        message="RERA compliance status retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "overallCompliant": compliant_count == total_count,
            "compliancePercentage": round(compliant_count / total_count * 100, 1),
            "complianceItems": [
                {"id": item[0], "compliant": item[1], "name": item[2]}
                for item in compliance_items
            ],
            "nextDueDate": min(
                (f.get("nextDueDate") for f in rera_filings if f.get("nextDueDate")),
                default=None
            )
        }
    )