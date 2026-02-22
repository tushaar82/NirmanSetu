"""RERA compliance router."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File

from app.models.common import ApiResponse, PaginatedResponse
from app.models.rera import (
    ReraFiling, CreateReraFilingRequest, UpdateReraFilingRequest,
    EscrowCheckResponse, PdfGenerationResponse
)
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/rera", tags=["RERA"])


@router.get("/projects/{project_id}/filings", response_model=ApiResponse[PaginatedResponse[ReraFiling]])
async def get_filings(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all RERA filings for a project."""
    project = firebase_service.get_document("projects", project_id)
    if not project or project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=404, detail="Project not found")
    
    filings = firebase_service.query_documents(
        "rera_filings",
        filters=[("project_id", "==", project_id)],
        order_by="year"
    )
    
    return ApiResponse(
        data=PaginatedResponse(
            items=[ReraFiling(**f) for f in filings],
            total=len(filings),
            page=1,
            per_page=len(filings),
            total_pages=1
        )
    )


@router.get("/filings/{filing_id}", response_model=ApiResponse[ReraFiling])
async def get_filing(
    filing_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a single RERA filing."""
    filing = firebase_service.get_document("rera_filings", filing_id)
    if not filing:
        raise HTTPException(status_code=404, detail="Filing not found")
    
    project = firebase_service.get_document("projects", filing["project_id"])
    if not project or project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ApiResponse(data=ReraFiling(**filing))


@router.post("/projects/{project_id}/filings", response_model=ApiResponse[ReraFiling])
async def create_filing(
    project_id: str,
    data: CreateReraFilingRequest,
    current_user: dict = Depends(require_admin)
):
    """Create a new RERA filing."""
    project = firebase_service.get_document("projects", project_id)
    if not project or project["company_id"] != current_user["company_id"]:
        raise HTTPException(status_code=404, detail="Project not found")
    
    filing_data = data.model_dump()
    filing_data["project_id"] = project_id
    filing_data["created_by"] = current_user["id"]
    
    filing_id = firebase_service.create_document("rera_filings", filing_data)
    created = firebase_service.get_document("rera_filings", filing_id)
    
    return ApiResponse(data=ReraFiling(**created), message="Filing created")


@router.post("/filings/{filing_id}/submit", response_model=ApiResponse[ReraFiling])
async def submit_filing(
    filing_id: str,
    current_user: dict = Depends(require_admin)
):
    """Submit a filing for approval."""
    filing = firebase_service.get_document("rera_filings", filing_id)
    if not filing:
        raise HTTPException(status_code=404, detail="Filing not found")
    
    firebase_service.update_document(
        "rera_filings",
        filing_id,
        {"compliance_status": "submitted"}
    )
    
    updated = firebase_service.get_document("rera_filings", filing_id)
    return ApiResponse(data=ReraFiling(**updated), message="Filing submitted")


@router.get("/filings/{filing_id}/escrow-check", response_model=ApiResponse[EscrowCheckResponse])
async def check_escrow(
    filing_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Check escrow compliance (70% rule)."""
    filing = firebase_service.get_document("rera_filings", filing_id)
    if not filing:
        raise HTTPException(status_code=404, detail="Filing not found")
    
    percentage = filing.get("escrow_utilization_percent", 0)
    compliant = percentage <= 70
    
    if percentage <= 50:
        alert_level = "green"
        message = "Escrow utilization within safe limits"
    elif percentage <= 70:
        alert_level = "amber"
        message = "Escrow utilization approaching limit"
    else:
        alert_level = "red"
        message = "Escrow utilization exceeds 70% limit"
    
    return ApiResponse(
        data=EscrowCheckResponse(
            compliant=compliant,
            percentage=percentage,
            alert_level=alert_level,
            message=message
        )
    )


@router.post("/filings/{filing_id}/photos")
async def upload_photo(
    filing_id: str,
    file: UploadFile = File(...),
    photo_type: str = "progress",
    current_user: dict = Depends(require_admin)
):
    """Upload progress photo for a filing."""
    filing = firebase_service.get_document("rera_filings", filing_id)
    if not filing:
        raise HTTPException(status_code=404, detail="Filing not found")
    
    # Upload to Firebase Storage
    contents = await file.read()
    file_path = f"rera_photos/{filing_id}/{file.filename}"
    url = firebase_service.upload_file(contents, file_path, file.content_type)
    
    # Create photo record
    photo_data = {
        "filing_id": filing_id,
        "photo_type": photo_type,
        "file_path": url,
        "uploaded_by": current_user["id"]
    }
    firebase_service.create_document("rera_photos", photo_data)
    
    return ApiResponse(data={"url": url}, message="Photo uploaded")