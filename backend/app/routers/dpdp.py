"""DPDP (Digital Personal Data Protection) router for data privacy compliance."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/dpdp", tags=["dpdp"])
firebase = FirebaseService()


@router.get("/consent-records")
async def get_consent_records(
    data_principal: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get consent records."""
    filters = []
    if data_principal:
        filters.append(("dataPrincipal", "==", data_principal))
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("consent_records", filters)
    
    return ApiResponse(
        success=True,
        message="Consent records retrieved",
        data=docs
    )


@router.post("/consent")
async def record_consent(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Record consent from data principal."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    consent_data = {
        **data,
        "companyId": company_id,
        "recordedBy": current_user["uid"],
        "recordedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("consent_records", consent_data)
    consent_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Consent recorded",
        data=consent_data
    )


@router.post("/consent/{consent_id}/withdraw")
async def withdraw_consent(
    consent_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Withdraw consent."""
    doc = firebase.get_document("consent_records", consent_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Consent record not found")
    
    updates = {
        "status": "withdrawn",
        "withdrawnAt": datetime.now().isoformat(),
        "withdrawalReason": data.get("reason"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("consent_records", consent_id, updates)
    
    return ApiResponse(
        success=True,
        message="Consent withdrawn",
        data={**doc, **updates}
    )


@router.get("/sdf-compliance")
async def get_sdf_compliance(
    month: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get Significant Data Fiduciary compliance status."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    if month:
        filters.append(("month", "==", month))
    
    docs = firebase.query_documents("sdf_compliance", filters)
    
    return ApiResponse(
        success=True,
        message="SDF compliance retrieved",
        data=docs
    )


@router.post("/sdf-compliance")
async def create_sdf_compliance(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create SDF compliance record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    sdf_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("sdf_compliance", sdf_data)
    sdf_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="SDF compliance record created",
        data=sdf_data
    )


@router.get("/breach-incidents")
async def get_breach_incidents(
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get data breach incidents."""
    filters = []
    if severity:
        filters.append(("severity", "==", severity))
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("breach_incidents", filters)
    
    return ApiResponse(
        success=True,
        message="Breach incidents retrieved",
        data=docs
    )


@router.post("/breach-incidents")
async def report_breach_incident(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Report a data breach incident."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    incident_data = {
        **data,
        "companyId": company_id,
        "reportedBy": current_user["uid"],
        "status": "reported",
        "reportedAt": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("breach_incidents", incident_data)
    incident_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Breach incident reported",
        data=incident_data
    )


@router.get("/processing-activities")
async def get_processing_activities(
    current_user: dict = Depends(get_current_user)
):
    """Get data processing activities inventory."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    docs = firebase.query_documents("processing_activities", filters)
    
    return ApiResponse(
        success=True,
        message="Processing activities retrieved",
        data=docs
    )


@router.post("/processing-activities")
async def create_processing_activity(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create processing activity record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    activity_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("processing_activities", activity_data)
    activity_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Processing activity recorded",
        data=activity_data
    )


@router.get("/dpo-details")
async def get_dpo_details(
    current_user: dict = Depends(get_current_user)
):
    """Get Data Protection Officer details."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    docs = firebase.query_documents("dpo_details", filters)
    
    return ApiResponse(
        success=True,
        message="DPO details retrieved",
        data=docs[0] if docs else None
    )


@router.post("/dpo-details")
async def create_dpo_details(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create or update DPO details."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    dpo_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("dpo_details", dpo_data)
    dpo_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="DPO details recorded",
        data=dpo_data
    )


@router.get("/consents")
async def get_consent_records(
    data_subject_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get consent management records."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = [("companyId", "==", company_id)] if company_id else []
    if data_subject_type:
        filters.append(("dataSubjectType", "==", data_subject_type))
    if status:
        filters.append(("status", "==", status))

    docs = firebase.query_documents("consent_records", filters)

    return ApiResponse(
        success=True,
        message="Consent records retrieved",
        data=docs
    )


@router.post("/consents")
async def create_consent_record(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create consent record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    consent_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "active",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("consent_records", consent_data)
    consent_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Consent record created",
        data=consent_data
    )


@router.post("/consents/{consent_id}/withdraw")
async def withdraw_consent(
    consent_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Withdraw consent."""
    doc = firebase.get_document("consent_records", consent_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Consent record not found")

    updates = {
        "status": "withdrawn",
        "withdrawnAt": datetime.now().isoformat(),
        "withdrawalReason": data.get("reason"),
        "updatedAt": datetime.now().isoformat()
    }

    firebase.update_document("consent_records", consent_id, updates)

    return ApiResponse(
        success=True,
        message="Consent withdrawn",
        data={**doc, **updates}
    )


@router.get("/aadhaar-data")
async def get_aadhaar_data(
    worker_id: Optional[str] = Query(None),
    masked: bool = Query(True),
    current_user: dict = Depends(get_current_user)
):
    """Get Aadhaar data (masked by default for privacy)."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = [("companyId", "==", company_id)] if company_id else []
    if worker_id:
        filters.append(("workerId", "==", worker_id))

    docs = firebase.query_documents("aadhaar_data", filters)

    # Mask Aadhaar numbers if requested
    if masked:
        for doc in docs:
            aadhaar = doc.get("aadhaarNumber", "")
            if aadhaar and len(aadhaar) >= 4:
                doc["aadhaarNumber"] = "XXXX-XXXX-" + aadhaar[-4:]
            doc["biometricData"] = "[REDACTED]"

    return ApiResponse(
        success=True,
        message="Aadhaar data retrieved",
        data=docs
    )


@router.post("/data-breach-reports")
async def report_data_breach(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Report a data breach incident."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    breach_data = {
        **data,
        "companyId": company_id,
        "reportedBy": current_user["uid"],
        "status": "reported",
        "reportedAt": datetime.now().isoformat(),
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("data_breach_reports", breach_data)
    breach_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Data breach reported",
        data=breach_data
    )


@router.get("/consent-templates")
async def get_consent_templates(
    template_type: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get consent form templates."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None

    filters = [("companyId", "==", company_id)] if company_id else []
    if template_type:
        filters.append(("templateType", "==", template_type))

    docs = firebase.query_documents("consent_templates", filters)

    return ApiResponse(
        success=True,
        message="Consent templates retrieved",
        data=docs
    )


@router.post("/consent-templates")
async def create_consent_template(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create consent form template."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId")

    template_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("consent_templates", template_data)
    template_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Consent template created",
        data=template_data
    )


@router.post("/data-erasure-requests")
async def create_erasure_request(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create data erasure request."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    request_data = {
        **data,
        "companyId": company_id,
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("erasure_requests", request_data)
    request_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Erasure request created",
        data=request_data
    )