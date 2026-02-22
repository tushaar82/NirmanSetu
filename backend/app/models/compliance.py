"""Compliance-related Pydantic models."""
from typing import Optional, List, Dict, Any
from datetime import date
from pydantic import BaseModel, Field


class ComplianceItem(BaseModel):
    """Compliance checklist item."""
    id: str
    title: str
    description: Optional[str] = None
    category: str  # labour, rera, bocw, clra, taxation, safety
    status: str  # pending, in_progress, completed, overdue
    dueDate: Optional[str] = None
    completedDate: Optional[str] = None
    projectId: Optional[str] = None
    companyId: Optional[str] = None
    assignedTo: Optional[str] = None
    priority: str = "medium"  # low, medium, high
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class ComplianceChecklistResponse(BaseModel):
    """Compliance checklist response."""
    items: List[ComplianceItem]
    total: int
    completed: int
    overdue: int
    by_category: Dict[str, List[ComplianceItem]]


class ComplianceEvent(BaseModel):
    """Compliance calendar event."""
    id: str
    title: str
    date: str
    type: str
    status: str
    priority: str = "medium"


class ComplianceCalendarResponse(BaseModel):
    """Compliance calendar response."""
    events: List[ComplianceEvent]
    events_by_day: Dict[int, List[ComplianceEvent]]
    month: int
    year: int


class BocwRegistration(BaseModel):
    """BOCW registration model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    establishmentName: str
    address: str
    employerName: str
    employerContact: str
    natureOfWork: str
    maxWorkersEmployed: int
    registrationNumber: Optional[str] = None
    registrationDate: Optional[str] = None
    status: str = "pending"  # pending, active, expired, rejected
    expiryDate: Optional[str] = None
    documents: Optional[List[Dict[str, Any]]] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class BocwRegistrationCreate(BaseModel):
    """Create BOCW registration."""
    projectId: Optional[str] = None
    establishmentName: str
    address: str
    employerName: str
    employerContact: str
    natureOfWork: str
    maxWorkersEmployed: int


class BocwCessCalculation(BaseModel):
    """BOCW cess calculation."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    periodStart: str
    periodEnd: str
    worker_count: int
    wages_paid: float
    cess_rate: float = 0.01  # 1% default
    cess_amount: float
    breakdown: Optional[Dict[str, Any]] = None
    status: str = "calculated"  # calculated, paid, pending
    paymentDate: Optional[str] = None
    challanNumber: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class BocwCessCalculationCreate(BaseModel):
    """Create BOCW cess calculation."""
    projectId: Optional[str] = None
    periodStart: str
    periodEnd: str
    worker_count: int
    wages_paid: float


class ClraRegistration(BaseModel):
    """CLRA (Contract Labour) registration model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    establishmentName: str
    address: str
    principalEmployerName: str
    principalEmployerContact: str
    natureOfWork: str
    maxContractWorkers: int
    contractorCount: int = 0
    registrationNumber: Optional[str] = None
    registrationDate: Optional[str] = None
    status: str = "pending"  # pending, active, expired, rejected
    expiryDate: Optional[str] = None
    documents: Optional[List[Dict[str, Any]]] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class ClraRegistrationCreate(BaseModel):
    """Create CLRA registration."""
    projectId: Optional[str] = None
    establishmentName: str
    address: str
    principalEmployerName: str
    principalEmployerContact: str
    natureOfWork: str
    maxContractWorkers: int
    contractorCount: int = 0


class LabourLicense(BaseModel):
    """Contractor labour license under CLRA."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    contractorId: Optional[str] = None
    contractorName: str
    licenseNumber: str
    licenseDate: str
    validUpto: str
    maxWorkersAllowed: int
    natureOfWork: str
    location: str
    status: str = "active"  # active, expired, suspended
    feePaid: float
    securityDeposit: float
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class MusterRoll(BaseModel):
    """Muster roll entry."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    workerId: str
    workerName: str
    month: int
    year: int
    daysWorked: int
    overtimeHours: float = 0
    wagesEarned: float
    deductions: float = 0
    netWages: float
    attendance: Dict[str, str]  # day -> status (P, A, H, etc.)
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class WagesRegister(BaseModel):
    """Wages register entry."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    workerId: str
    workerName: str
    designation: str
    month: int
    year: int
    basicWages: float
    da: float = 0
    hra: float = 0
    overtime: float = 0
    totalWages: float
    pfDeduction: float = 0
    esiDeduction: float = 0
    ptDeduction: float = 0
    otherDeductions: float = 0
    totalDeductions: float
    netWages: float
    paymentDate: Optional[str] = None
    paymentMode: str = "bank_transfer"  # cash, bank_transfer, cheque
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None