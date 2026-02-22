"""CLRA (Contract Labour Regulation and Abolition) Act Pydantic models."""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# ==================== Form XVI - Muster Roll Types ====================

class AttendanceEntry(BaseModel):
    """Daily attendance entry for muster roll."""
    day: int
    status: str  # present, absent, rest, leave
    overtimeHours: Optional[float] = 0
    remarks: Optional[str] = None


class MusterRollWorkerEntry(BaseModel):
    """Worker entry in muster roll."""
    workerId: str
    workerName: str
    fatherName: str
    gender: str
    age: int
    natureOfWork: str
    attendance: List[AttendanceEntry]
    totalDaysPresent: int
    totalDaysAbsent: int
    restDays: int
    leaveDays: int
    totalOvertimeHours: float


class FormXVI_MusterRoll(BaseModel):
    """Form XVI - Muster Roll as per CLRA Rules."""
    id: Optional[str] = None
    projectId: str
    contractorId: str
    contractorName: str
    monthYear: str  # Format: YYYY-MM
    establishmentName: str
    establishmentAddress: str
    principalEmployer: str
    workers: List[MusterRollWorkerEntry]
    displayInfo: Optional[Dict[str, Any]] = None
    displayedFrom: Optional[str] = None
    displayedUntil: Optional[str] = None
    isDisplayed: bool = False
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class CreateMusterRollDTO(BaseModel):
    """Create muster roll request."""
    projectId: str
    contractorId: str
    monthYear: str


# ==================== Form XVII - Wages Register Types ====================

class WageDeductions(BaseModel):
    """Wage deductions breakdown."""
    pf: float = 0
    esi: float = 0
    advance: float = 0
    fines: float = 0
    damageOrLoss: float = 0
    other: float = 0


class WageEntry(BaseModel):
    """Individual wage entry."""
    entryId: str
    workerId: str
    workerName: str
    fatherName: str
    daysWorked: int
    daysPaid: int
    basicWages: float
    dearnessAllowance: float
    overtimeEarnings: float
    otherAllowances: float
    totalEarnings: float
    deductions: WageDeductions
    totalDeductions: float
    netWagesPaid: float
    dateOfPayment: Optional[str] = None
    paymentMode: Optional[str] = None  # cash, bank_transfer, cheque
    signatureOrThumbImpression: Optional[str] = None


class FormXVII_WagesRegister(BaseModel):
    """Form XVII - Wages Register as per CLRA Rules."""
    id: Optional[str] = None
    projectId: str
    contractorId: str
    contractorName: str
    periodFrom: str
    periodTo: str
    establishmentName: str
    establishmentAddress: str
    principalEmployer: str
    entries: List[WageEntry]
    summary: Optional[Dict[str, Any]] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class CreateWagesRegisterDTO(BaseModel):
    """Create wages register request."""
    projectId: str
    contractorId: str
    periodFrom: str
    periodTo: str


# ==================== Form XVIII - Combined Register Types ====================

class FormXVIII_CombinedRegister(BaseModel):
    """Form XVIII - Combined Register of OT, Wages, and Attendance."""
    id: Optional[str] = None
    projectId: str
    contractorId: str
    monthYear: str
    establishmentName: str
    entries: List[Dict[str, Any]]  # Combined entries
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


# ==================== Form V - Contractor License Types ====================

class FormV_ContractorLicense(BaseModel):
    """Form V - Certificate of Registration for Contractor."""
    id: Optional[str] = None
    projectId: str
    contractorId: str
    contractorName: str
    licenseNumber: str
    certificateValidFrom: str
    certificateValidTo: str
    maxWorkersAllowed: int
    natureOfWork: str
    locationOfWork: str
    principalEmployer: str
    principalEmployerAddress: str
    feePaid: float
    securityDeposit: float
    renewalHistory: List[Dict[str, Any]] = []
    isActive: bool = True
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


# ==================== Form XV - Service Certificate Types ====================

class FormXV_ServiceCertificate(BaseModel):
    """Form XV - Service Certificate for Contract Labour."""
    id: Optional[str] = None
    workerId: str
    workerName: str
    fatherName: str
    projectId: str
    contractorId: str
    natureOfWork: str
    workLocation: str
    periodFrom: str
    periodTo: str
    totalDaysWorked: int
    averageDailyWages: float
    lastDrawnWages: float
    reasonForTermination: Optional[str] = None
    certificateDate: str
    issuedBy: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class CreateServiceCertificateDTO(BaseModel):
    """Create service certificate request."""
    workerId: str
    projectId: str
    contractorId: str
    periodFrom: str
    periodTo: str


# ==================== CLRA Compliance Types ====================

class CLRAComplianceStatus(BaseModel):
    """CLRA compliance status for project."""
    id: Optional[str] = None
    projectId: str
    contractorId: str
    registrationStatus: str  # registered, pending, not_required
    licenseNumber: Optional[str] = None
    maxWorkersAllowed: int
    currentWorkers: int
    musterRollStatus: str  # compliant, pending, overdue
    wagesRegisterStatus: str
    lastMusterRollDate: Optional[str] = None
    lastWagesRegisterDate: Optional[str] = None
    complianceScore: float
    violations: List[Dict[str, Any]]
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None
