"""Financial router for payments, transactions, and cost control."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime

from app.models.common import ApiResponse, PaginatedResponse
from app.models.financial import (
    PaymentRequisition, PaymentRequisitionCreate,
    FinancialTransaction, FinancialTransactionCreate,
    CostControlData, CostControlSummary,
    FundFlow, EscrowTransaction
)
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/financial", tags=["financial"])
firebase = FirebaseService()


@router.get("/payments", response_model=ApiResponse[PaginatedResponse[PaymentRequisition]])
async def get_payment_requisitions(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get payment requisitions."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("payment_requisitions", filters)
    items = [PaymentRequisition(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Payment requisitions retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/payments", response_model=ApiResponse[PaymentRequisition])
async def create_payment_requisition(
    data: PaymentRequisitionCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create new payment requisition."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    payment_data = data.model_dump()
    payment_data.update({
        "companyId": company_id,
        "requestedBy": current_user["uid"],
        "requestedByName": user_doc.get("displayName", "") if user_doc else "",
        "status": "pending",
        "approvalStatus": "pending",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("payment_requisitions", payment_data)
    payment_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Payment requisition created",
        data=PaymentRequisition(**payment_data)
    )


@router.get("/transactions", response_model=ApiResponse[PaginatedResponse[FinancialTransaction]])
async def get_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    transaction_type: Optional[str] = Query(None, alias="type"),
    current_user: dict = Depends(get_current_user)
):
    """Get financial transactions."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if transaction_type:
        filters.append(("type", "==", transaction_type))
    
    docs = firebase.query_documents("financial_transactions", filters)
    items = [FinancialTransaction(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Transactions retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/transactions", response_model=ApiResponse[FinancialTransaction])
async def create_transaction(
    data: FinancialTransactionCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create financial transaction."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    transaction_data = data.model_dump()
    transaction_data.update({
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("financial_transactions", transaction_data)
    transaction_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Transaction created",
        data=FinancialTransaction(**transaction_data)
    )


@router.get("/cost-control/summary", response_model=ApiResponse[CostControlSummary])
async def get_cost_control_summary(
    project_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get cost control summary."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    
    docs = firebase.query_documents("cost_control_data", filters)
    
    total_budget = sum(doc.get("budget", 0) for doc in docs)
    total_actual = sum(doc.get("actual", 0) for doc in docs)
    total_forecast = sum(doc.get("forecast", 0) for doc in docs)
    
    variance = total_budget - total_actual if total_budget > 0 else 0
    variance_percent = (variance / total_budget * 100) if total_budget > 0 else 0
    
    return ApiResponse(
        success=True,
        message="Cost control summary retrieved",
        data=CostControlSummary(
            total_budget=total_budget,
            total_actual=total_actual,
            total_forecast=total_forecast,
            variance=variance,
            variance_percent=round(variance_percent, 2),
            item_count=len(docs)
        )
    )


@router.get("/cost-control", response_model=ApiResponse[PaginatedResponse[CostControlData]])
async def get_cost_control_data(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get detailed cost control data."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if category:
        filters.append(("category", "==", category))
    
    docs = firebase.query_documents("cost_control_data", filters)
    items = [CostControlData(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Cost control data retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.get("/escrow/transactions", response_model=ApiResponse[PaginatedResponse[EscrowTransaction]])
async def get_escrow_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get escrow account transactions."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    
    docs = firebase.query_documents("escrow_transactions", filters)
    items = [EscrowTransaction(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Escrow transactions retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )