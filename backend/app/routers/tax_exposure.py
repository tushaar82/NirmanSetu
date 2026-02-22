"""Tax Exposure router for tax compliance and GST/TDS calculations."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/tax-exposure", tags=["tax-exposure"])
firebase = FirebaseService()


@router.get("/dashboard")
async def get_tax_dashboard(
    current_user: dict = Depends(get_current_user)
):
    """Get tax exposure dashboard summary."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id)] if company_id else []
    
    # Get GST obligations
    gst_docs = firebase.query_documents("gst_obligations", filters)
    total_gst_liability = sum(g.get("taxAmount", 0) for g in gst_docs)
    pending_gst = sum(1 for g in gst_docs if g.get("status") == "pending")
    
    # Get TDS obligations
    tds_docs = firebase.query_documents("tds_obligations", filters)
    total_tds_liability = sum(t.get("taxAmount", 0) for t in tds_docs)
    pending_tds = sum(1 for t in tds_docs if t.get("status") == "pending")
    
    # Get ITC claims
    itc_docs = firebase.query_documents("itc_claims", filters)
    total_itc = sum(i.get("claimAmount", 0) for i in itc_docs)
    
    return ApiResponse(
        success=True,
        message="Tax dashboard retrieved",
        data={
            "totalGSTLiability": total_gst_liability,
            "pendingGSTCount": pending_gst,
            "totalTDSLiability": total_tds_liability,
            "pendingTDSCount": pending_tds,
            "totalITCAvailable": total_itc,
            "netTaxExposure": total_gst_liability + total_tds_liability - total_itc
        }
    )


@router.get("/gst-obligations")
async def get_gst_obligations(
    financial_year: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get GST obligations."""
    filters = []
    if financial_year:
        filters.append(("financialYear", "==", financial_year))
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("gst_obligations", filters)
    
    return ApiResponse(
        success=True,
        message="GST obligations retrieved",
        data=docs
    )


@router.post("/gst-obligations")
async def create_gst_obligation(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create GST obligation record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    obligation_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("gst_obligations", obligation_data)
    obligation_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="GST obligation created",
        data=obligation_data
    )


@router.post("/gst-obligations/{obligation_id}/file")
async def file_gst_return(
    obligation_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Mark GST return as filed."""
    doc = firebase.get_document("gst_obligations", obligation_id)
    if not doc:
        raise HTTPException(status_code=404, detail="GST obligation not found")
    
    updates = {
        "status": "filed",
        "filedAt": datetime.now().isoformat(),
        "filedBy": current_user["uid"],
        "acknowledgmentNumber": data.get("acknowledgmentNumber"),
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("gst_obligations", obligation_id, updates)
    
    return ApiResponse(
        success=True,
        message="GST return filed",
        data={**doc, **updates}
    )


@router.get("/tds-obligations")
async def get_tds_obligations(
    financial_year: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get TDS obligations."""
    filters = []
    if financial_year:
        filters.append(("financialYear", "==", financial_year))
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("tds_obligations", filters)
    
    return ApiResponse(
        success=True,
        message="TDS obligations retrieved",
        data=docs
    )


@router.post("/tds-obligations")
async def create_tds_obligation(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create TDS obligation record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    obligation_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("tds_obligations", obligation_data)
    obligation_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="TDS obligation created",
        data=obligation_data
    )


@router.get("/itc-claims")
async def get_itc_claims(
    financial_year: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get ITC claims."""
    filters = []
    if financial_year:
        filters.append(("financialYear", "==", financial_year))
    if status:
        filters.append(("status", "==", status))
    
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    if company_id:
        filters.append(("companyId", "==", company_id))
    
    docs = firebase.query_documents("itc_claims", filters)
    
    return ApiResponse(
        success=True,
        message="ITC claims retrieved",
        data=docs
    )


@router.post("/itc-claims")
async def create_itc_claim(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create ITC claim record."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    claim_data = {
        **data,
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "status": "claimed",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("itc_claims", claim_data)
    claim_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="ITC claim created",
        data=claim_data
    )


@router.get("/contractor-tds/{contractor_id}")
async def get_contractor_tds(
    contractor_id: str,
    financial_year: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get TDS details for a contractor."""
    filters = [("contractorId", "==", contractor_id)]
    if financial_year:
        filters.append(("financialYear", "==", financial_year))
    
    docs = firebase.query_documents("contractor_tds", filters)
    
    total_tds = sum(d.get("tdsAmount", 0) for d in docs)
    
    return ApiResponse(
        success=True,
        message="Contractor TDS retrieved",
        data={
            "contractorId": contractor_id,
            "tdsDeductions": docs,
            "totalTDS": total_tds
        }
    )


@router.get("/alerts")
async def get_tax_alerts(
    current_user: dict = Depends(get_current_user)
):
    """Get tax compliance alerts."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = [("companyId", "==", company_id), ("read", "==", False)] if company_id else []
    docs = firebase.query_documents("tax_alerts", filters)
    
    return ApiResponse(
        success=True,
        message="Tax alerts retrieved",
        data=docs
    )


@router.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_tax_alert(
    alert_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Acknowledge tax alert."""
    doc = firebase.get_document("tax_alerts", alert_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    updates = {
        "read": True,
        "acknowledgedBy": current_user["uid"],
        "acknowledgedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("tax_alerts", alert_id, updates)
    
    return ApiResponse(
        success=True,
        message="Alert acknowledged",
        data={**doc, **updates}
    )