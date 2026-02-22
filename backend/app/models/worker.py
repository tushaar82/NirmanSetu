"""Worker models."""
from typing import Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime


WorkerCategory = Literal["skilled", "semi_skilled", "unskilled", "supervisory"]
WorkerStatus = Literal["active", "inactive", "on_leave", "terminated"]


class BankAccount(BaseModel):
    """Bank account details."""
    account_number: str
    ifsc_code: str
    bank_name: str
    branch_name: str
    account_holder_name: str


class Worker(BaseModel):
    """Worker model."""
    id: str
    contractor_id: str
    project_id: str
    company_id: str
    name: str
    father_name: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Literal["male", "female", "other"]
    category: WorkerCategory
    designation: str
    aadhaar_mask: Optional[str] = None  # Masked Aadhaar number
    pan_encrypted: Optional[str] = None
    bank_account: Optional[BankAccount] = None
    date_of_joining: str
    date_of_leaving: Optional[str] = None
    status: WorkerStatus = "active"
    bocw_registration: Optional[str] = None
    uan_number: Optional[str] = None
    esi_number: Optional[str] = None
    photo_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None


class WorkerCreateRequest(BaseModel):
    """Create worker request."""
    contractor_id: str
    project_id: str
    name: str
    father_name: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Literal["male", "female", "other"]
    category: WorkerCategory
    designation: str
    aadhaar_mask: Optional[str] = None
    pan_encrypted: Optional[str] = None
    bank_account: Optional[BankAccount] = None
    date_of_joining: str
    bocw_registration: Optional[str] = None
    uan_number: Optional[str] = None
    esi_number: Optional[str] = None


class WorkerUpdateRequest(BaseModel):
    """Update worker request."""
    contractor_id: Optional[str] = None
    project_id: Optional[str] = None
    name: Optional[str] = None
    father_name: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[Literal["male", "female", "other"]] = None
    category: Optional[WorkerCategory] = None
    designation: Optional[str] = None
    aadhaar_mask: Optional[str] = None
    pan_encrypted: Optional[str] = None
    bank_account: Optional[BankAccount] = None
    date_of_joining: Optional[str] = None
    date_of_leaving: Optional[str] = None
    status: Optional[WorkerStatus] = None
    bocw_registration: Optional[str] = None
    uan_number: Optional[str] = None
    esi_number: Optional[str] = None


class WorkerFilters(BaseModel):
    """Worker filters."""
    project_id: Optional[str] = None
    contractor_id: Optional[str] = None
    status: Optional[WorkerStatus] = None
    category: Optional[WorkerCategory] = None
    search: Optional[str] = None
    page: int = 1
    per_page: int = 20


class HealthCheckup(BaseModel):
    """Health checkup record."""
    id: str
    worker_id: str
    checkup_date: str
    facility_name: str
    doctor_name: str
    fitness_status: str
    next_due_date: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class BocwDaysResponse(BaseModel):
    """BOCW days calculation response."""
    days: int
    eligible: bool


class BulkImportResponse(BaseModel):
    """Bulk import response."""
    total_rows: int
    successful: int
    failed: int
    errors: list[dict] = []


class WageCalculation(BaseModel):
    """Wage calculation model."""
    id: str
    worker_id: str
    project_id: str
    month_year: str  # Format: YYYY-MM
    basic_wage: float
    dearness_allowance: float
    overtime_hours: float
    overtime_amount: float
    total_wages: float
    deductions: dict = {}  # ESI, PF, etc.
    net_payable: float
    status: str = "calculated"  # calculated, approved, paid
    created_at: datetime = Field(default_factory=datetime.utcnow)