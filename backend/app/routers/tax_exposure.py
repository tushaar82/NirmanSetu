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


@router.get("/projects/{project_id}/gst-summary")
async def get_project_gst_summary(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get GST summary for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]

    # Get GST returns
    returns = firebase.query_documents("gst_returns", filters)

    # Calculate totals
    total_output_tax = sum(r.get("outputTax", 0) for r in returns)
    total_input_tax = sum(r.get("inputTax", 0) for r in returns)
    total_itc_claimed = sum(r.get("itcClaimed", 0) for r in returns)

    # Get pending liabilities
    pending = [r for r in returns if r.get("status") == "pending"]
    pending_liability = sum(r.get("taxLiability", 0) for r in pending)

    return ApiResponse(
        success=True,
        message="Project GST summary retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "totalOutputTax": round(total_output_tax, 2),
            "totalInputTax": round(total_input_tax, 2),
            "totalITCClaimed": round(total_itc_claimed, 2),
            "pendingLiability": round(pending_liability, 2),
            "returnsCount": len(returns),
            "pendingReturns": len(pending),
            "gstin": project.get("gstin")
        }
    )


@router.get("/projects/{project_id}/tds-summary")
async def get_project_tds_summary(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get TDS summary for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]

    # Get TDS payments
    tds_payments = firebase.query_documents("tds_payments", filters)

    # Calculate totals by section
    section_totals = {}
    total_deducted = 0
    total_deposited = 0

    for payment in tds_payments:
        section = payment.get("section", "194C")
        amount = payment.get("tdsAmount", 0)
        deposited = payment.get("depositedAmount", 0)

        if section not in section_totals:
            section_totals[section] = {"deducted": 0, "deposited": 0}

        section_totals[section]["deducted"] += amount
        section_totals[section]["deposited"] += deposited
        total_deducted += amount
        total_deposited += deposited

    return ApiResponse(
        success=True,
        message="Project TDS summary retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "totalDeducted": round(total_deducted, 2),
            "totalDeposited": round(total_deposited, 2),
            "pendingDeposits": round(total_deducted - total_deposited, 2),
            "sectionBreakdown": section_totals,
            "paymentsCount": len(tds_payments)
        }
    )


@router.get("/projects/{project_id}/itc-ledger")
async def get_project_itc_ledger(
    project_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get ITC ledger for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]

    itc_records = firebase.query_documents("itc_ledger", filters)

    # Filter by date if provided
    if start_date:
        itc_records = [r for r in itc_records if r.get("date", "") >= start_date]
    if end_date:
        itc_records = [r for r in itc_records if r.get("date", "") <= end_date]

    # Sort by date
    itc_records.sort(key=lambda x: x.get("date", ""), reverse=True)

    # Calculate balance
    total_igst = sum(r.get("igst", 0) for r in itc_records if r.get("type") == "credit")
    total_cgst = sum(r.get("cgst", 0) for r in itc_records if r.get("type") == "credit")
    total_sgst = sum(r.get("sgst", 0) for r in itc_records if r.get("type") == "credit")

    return ApiResponse(
        success=True,
        message="Project ITC ledger retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "openingBalance": {"igst": 0, "cgst": 0, "sgst": 0},
            "credits": {
                "igst": round(total_igst, 2),
                "cgst": round(total_cgst, 2),
                "sgst": round(total_sgst, 2)
            },
            "records": itc_records
        }
    )


@router.post("/projects/{project_id}/gst-returns")
async def create_project_gst_return(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create GST return for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return_data = {
        **data,
        "projectId": project_id,
        "projectName": project.get("name"),
        "status": "draft",
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("gst_returns", return_data)
    return_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="GST return created",
        data=return_data
    )


@router.get("/projects/{project_id}/rcm-liability")
async def get_project_rcm_liability(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get Reverse Charge Mechanism liability for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id), ("rcmApplicable", "==", True)]

    rcm_records = firebase.query_documents("purchase_invoices", filters)

    total_liability = sum(r.get("rcmAmount", 0) for r in rcm_records)
    pending_liability = sum(r.get("rcmAmount", 0) for r in rcm_records if not r.get("isPaid", False))

    return ApiResponse(
        success=True,
        message="Project RCM liability retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "totalRCMLiability": round(total_liability, 2),
            "pendingRCMLiability": round(pending_liability, 2),
            "paidRCM": round(total_liability - pending_liability, 2),
            "recordsCount": len(rcm_records)
        }
    )


@router.get("/projects/{project_id}/input-credits")
async def get_project_input_credits(
    project_id: str,
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get input tax credit details for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]
    if status:
        filters.append(("status", "==", status))

    credits = firebase.query_documents("input_credits", filters)

    total_igst = sum(c.get("igst", 0) for c in credits)
    total_cgst = sum(c.get("cgst", 0) for c in credits)
    total_sgst = sum(c.get("sgst", 0) for c in credits)

    return ApiResponse(
        success=True,
        message="Project input credits retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "totalCredits": {
                "igst": round(total_igst, 2),
                "cgst": round(total_cgst, 2),
                "sgst": round(total_sgst, 2),
                "total": round(total_igst + total_cgst + total_sgst, 2)
            },
            "credits": credits
        }
    )


@router.get("/projects/{project_id}/composition-scheme")
async def get_project_composition_scheme(
    project_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get composition scheme eligibility for a project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Get project financials
    filters = [("projectId", "==", project_id)]
    invoices = firebase.query_documents("invoices", filters)

    annual_turnover = sum(i.get("amount", 0) for i in invoices)

    # Composition scheme limit for Maharashtra is 1.5 crores
    composition_limit = 15000000
    is_eligible = annual_turnover <= composition_limit

    return ApiResponse(
        success=True,
        message="Composition scheme details retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "annualTurnover": round(annual_turnover, 2),
            "compositionLimit": composition_limit,
            "isEligible": is_eligible,
            "taxRate": 6.0 if is_eligible else None,  # 6% for composition scheme
            "suggested": is_eligible and annual_turnover < 10000000
        }
    )


@router.post("/projects/{project_id}/invoices")
async def create_project_invoice(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create tax invoice for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    invoice_data = {
        **data,
        "projectId": project_id,
        "projectName": project.get("name"),
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("invoices", invoice_data)
    invoice_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="Invoice created",
        data=invoice_data
    )


@router.get("/projects/{project_id}/e-way-bills")
async def get_project_eway_bills(
    project_id: str,
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get e-way bills for a specific project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filters = [("projectId", "==", project_id)]
    if status:
        filters.append(("status", "==", status))

    bills = firebase.query_documents("eway_bills", filters)

    return ApiResponse(
        success=True,
        message="E-way bills retrieved",
        data={
            "projectId": project_id,
            "projectName": project.get("name"),
            "totalBills": len(bills),
            "activeBills": len([b for b in bills if b.get("status") == "active"]),
            "bills": bills
        }
    )


@router.post("/projects/{project_id}/tcs-records")
async def create_project_tcs_record(
    project_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Create TCS (Tax Collected at Source) record for a project."""
    project = firebase.get_document("projects", project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    tcs_data = {
        **data,
        "projectId": project_id,
        "projectName": project.get("name"),
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    doc_id = firebase.create_document("tcs_records", tcs_data)
    tcs_data["id"] = doc_id

    return ApiResponse(
        success=True,
        message="TCS record created",
        data=tcs_data
    )