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