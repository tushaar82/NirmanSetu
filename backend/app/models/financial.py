"""Financial-related Pydantic models."""
from typing import Optional, List, Dict, Any
from datetime import date
from pydantic import BaseModel, Field


class PaymentRequisition(BaseModel):
    """Payment requisition model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    requisitionNumber: Optional[str] = None
    beneficiaryName: str
    beneficiaryType: str  # contractor, vendor, worker, other
    amount: float
    currency: str = "INR"
    purpose: str
    category: str  # labour, material, equipment, overhead, other
    description: Optional[str] = None
    invoiceNumber: Optional[str] = None
    invoiceDate: Optional[str] = None
    dueDate: Optional[str] = None
    priority: str = "normal"  # low, normal, high, urgent
    status: str = "pending"  # pending, approved, rejected, processing, completed
    approvalStatus: str = "pending"  # pending, approved, rejected
    approvedBy: Optional[str] = None
    approvedAt: Optional[str] = None
    requestedBy: str
    requestedByName: str
    requestedAt: Optional[str] = None
    paymentMethod: Optional[str] = None  # bank_transfer, cheque, cash, upi
    bankAccountNumber: Optional[str] = None
    bankIfscCode: Optional[str] = None
    attachments: Optional[List[Dict[str, Any]]] = None
    notes: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class PaymentRequisitionCreate(BaseModel):
    """Create payment requisition."""
    projectId: Optional[str] = None
    beneficiaryName: str
    beneficiaryType: str
    amount: float
    purpose: str
    category: str
    description: Optional[str] = None
    invoiceNumber: Optional[str] = None
    invoiceDate: Optional[str] = None
    dueDate: Optional[str] = None
    priority: str = "normal"
    paymentMethod: Optional[str] = None
    bankAccountNumber: Optional[str] = None
    bankIfscCode: Optional[str] = None
    notes: Optional[str] = None


class FinancialTransaction(BaseModel):
    """Financial transaction model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    transactionNumber: Optional[str] = None
    type: str  # income, expense, transfer
    category: str  # sales, labour, material, equipment, overhead, etc.
    subcategory: Optional[str] = None
    amount: float
    currency: str = "INR"
    description: str
    referenceNumber: Optional[str] = None
    referenceType: Optional[str] = None  # invoice, po, contract, etc.
    transactionDate: str
    paymentMethod: str  # bank_transfer, cheque, cash, card, upi
    bankAccountId: Optional[str] = None
    counterpartyName: Optional[str] = None
    counterpartyType: Optional[str] = None  # client, contractor, vendor, worker
    gstApplicable: bool = False
    gstAmount: float = 0
    tdsApplicable: bool = False
    tdsAmount: float = 0
    attachments: Optional[List[Dict[str, Any]]] = None
    notes: Optional[str] = None
    createdBy: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class FinancialTransactionCreate(BaseModel):
    """Create financial transaction."""
    projectId: Optional[str] = None
    type: str
    category: str
    subcategory: Optional[str] = None
    amount: float
    description: str
    referenceNumber: Optional[str] = None
    referenceType: Optional[str] = None
    transactionDate: str
    paymentMethod: str
    bankAccountId: Optional[str] = None
    counterpartyName: Optional[str] = None
    counterpartyType: Optional[str] = None
    gstApplicable: bool = False
    gstAmount: float = 0
    tdsApplicable: bool = False
    tdsAmount: float = 0
    notes: Optional[str] = None


class CostControlData(BaseModel):
    """Cost control data item."""
    id: str
    companyId: Optional[str] = None
    projectId: str
    category: str  # labour, material, equipment, subcontractor, overhead
    subcategory: Optional[str] = None
    itemName: str
    description: Optional[str] = None
    unit: Optional[str] = None
    quantity: Optional[float] = None
    unitCost: float = 0
    budget: float
    actual: float = 0
    forecast: float = 0
    committed: float = 0  # POs/Contracts issued but not yet invoiced
    variance: float = 0
    variancePercent: float = 0
    wbsCode: Optional[str] = None
    costCode: Optional[str] = None
    notes: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class CostControlSummary(BaseModel):
    """Cost control summary."""
    total_budget: float
    total_actual: float
    total_forecast: float
    variance: float
    variance_percent: float
    item_count: int


class FundFlow(BaseModel):
    """Fund flow (cash flow) entry."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    period: str  # YYYY-MM
    openingBalance: float
    inflow: Dict[str, Any]  # category -> amount
    outflow: Dict[str, Any]  # category -> amount
    netFlow: float
    closingBalance: float
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class EscrowTransaction(BaseModel):
    """RERA escrow account transaction."""
    id: str
    companyId: Optional[str] = None
    projectId: str
    escrowAccountId: str
    transactionDate: str
    type: str  # deposit, withdrawal, transfer
    amount: float
    referenceNumber: str
    description: str
    purpose: str  # customer_payment, bank_disbursement, withdrawal_approval
    approvedBy: Optional[str] = None
    approvedByAuthority: Optional[str] = None  # RERA/bank authority
    relatedCustomerId: Optional[str] = None
    relatedUnitNumber: Optional[str] = None
    balanceAfter: float
    documents: Optional[List[Dict[str, Any]]] = None
    status: str = "completed"  # pending, completed, rejected
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class BankAccount(BaseModel):
    """Bank account model."""
    id: str
    companyId: Optional[str] = None
    accountName: str
    accountNumber: str
    bankName: str
    branchName: Optional[str] = None
    ifscCode: str
    accountType: str  # current, savings, escrow, fd, od
    currency: str = "INR"
    openingBalance: float = 0
    currentBalance: float = 0
    isDefault: bool = False
    isEscrow: bool = False
    projectId: Optional[str] = None  # If escrow account, link to project
    status: str = "active"  # active, inactive, closed
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class BudgetItem(BaseModel):
    """Budget item."""
    id: str
    companyId: Optional[str] = None
    projectId: str
    category: str
    subcategory: Optional[str] = None
    itemName: str
    description: Optional[str] = None
    quantity: float
    unit: str
    rate: float
    amount: float
    wbsCode: Optional[str] = None
    costCode: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None