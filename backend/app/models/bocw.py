"""BOCW (Building and Other Construction Workers) Act Pydantic models."""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class BocwCessInput(BaseModel):
    """Input for BOCW cess calculation."""
    projectId: str
    constructionCost: float = Field(..., description="Total cost excluding land")
    landCost: Optional[float] = 0
    projectDurationMonths: int
    commencementDate: str


class ApprovingAuthority(BaseModel):
    """Approving authority details."""
    type: str = Field(..., description="Type of authority")
    name: str
    officer: str


class CessCalculationBreakdown(BaseModel):
    """BOCW cess calculation breakdown."""
    baseAmount: float
    cessRate: float
    cessAmount: float
    penalty: float
    total: float


class BocwCessCalculation(BaseModel):
    """BOCW cess calculation result."""
    id: Optional[str] = None
    projectId: str
    constructionCost: float
    cessRate: float = 0.01  # 1% default
    cessAmount: float
    penaltyForDelay: Optional[float] = None
    totalPayable: float
    paymentDeadline: str
    isOverdue: bool
    daysOverdue: int
    approvingAuthority: ApprovingAuthority
    calculationBreakdown: CessCalculationBreakdown
    status: str = "calculated"  # calculated, paid, pending, overdue
    paymentDate: Optional[str] = None
    challanNumber: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class WorkPeriod(BaseModel):
    """Worker's work period."""
    startDate: str
    endDate: str
    projectId: str
    projectName: str
    contractorId: str
    daysWorked: int


class BocwEligibility(BaseModel):
    """BOCW worker eligibility details."""
    daysWorkedInLast12Months: int
    meets90DayRequirement: bool
    workHistory: List[WorkPeriod]
    certificateGenerated: bool
    certificatePath: Optional[str] = None


class BocwWorkerEnrollment(BaseModel):
    """BOCW worker enrollment record."""
    id: Optional[str] = None
    workerId: str
    projectId: str
    enrollmentDate: str
    status: str = "pending"  # pending, enrolled, rejected, suspended
    eligibility: BocwEligibility
    bocwRegistrationNumber: Optional[str] = None
    registrationDate: Optional[str] = None
    welfareBoardId: Optional[str] = None
    formVSubmitted: bool = False
    formVPath: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class BocwWelfareScheme(BaseModel):
    """BOCW welfare scheme."""
    id: Optional[str] = None
    name: str
    description: str
    schemeType: str  # health, education, housing, pension, maternity, etc.
    eligibilityCriteria: List[str]
    benefits: Dict[str, Any]
    documentsRequired: List[str]
    isActive: bool = True
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class WorkerWelfareBenefit(BaseModel):
    """Worker welfare benefit application."""
    id: Optional[str] = None
    workerId: str
    schemeId: str
    schemeName: str
    applicationDate: str
    status: str = "pending"  # pending, approved, rejected, disbursed
    documentsSubmitted: List[Dict[str, Any]]
    amountApplied: Optional[float] = None
    amountApproved: Optional[float] = None
    amountDisbursed: Optional[float] = None
    disbursementDate: Optional[str] = None
    bankReference: Optional[str] = None
    remarks: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class NinetyDayCertificate(BaseModel):
    """90-day work certificate for BOCW."""
    id: Optional[str] = None
    workerId: str
    workerName: str
    projectId: str
    projectName: str
    certificateNumber: str
    issueDate: str
    validUntil: str
    daysWorked: int
    workPeriods: List[WorkPeriod]
    isVerified: bool = False
    verifiedBy: Optional[str] = None
    verifiedAt: Optional[str] = None
    pdfPath: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


# Create/Update DTOs
class CreateBocwEnrollmentDTO(BaseModel):
    """Create BOCW enrollment request."""
    workerId: str
    projectId: str
    enrollmentDate: str


class ApplyForWelfareBenefitDTO(BaseModel):
    """Apply for welfare benefit request."""
    workerId: str
    schemeId: str
    amountApplied: Optional[float] = None
    documents: List[Dict[str, Any]] = []


class Generate90DayCertificateDTO(BaseModel):
    """Generate 90-day certificate request."""
    workerId: str
    projectId: str
