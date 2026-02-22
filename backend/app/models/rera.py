"""RERA compliance models."""
from typing import Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime


ComplianceStatus = Literal["compliant", "at_risk", "overdue", "pending"]


class ReraPhoto(BaseModel):
    """RERA progress photo."""
    id: str
    filing_id: str
    photo_type: str
    file_path: str
    thumbnail_path: Optional[str] = None
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    metadata: Optional[dict] = None


class ReraFiling(BaseModel):
    """RERA filing (QPR/APR)."""
    id: str
    project_id: str
    quarter: int = Field(..., ge=1, le=4)
    year: int
    form_type: Literal["QPR", "APR", "other"]
    construction_progress_percent: float = Field(..., ge=0, le=100)
    financial_progress_percent: float = Field(..., ge=0, le=100)
    escrow_utilization_percent: float = Field(..., ge=0, le=100)
    units_sold: int
    area_sold_sqft: float
    revenue_realized_inr: float
    compliance_status: ComplianceStatus = "pending"
    generated_pdf_path: Optional[str] = None
    filed_date: Optional[str] = None
    acknowledgment_number: Optional[str] = None
    created_by: str
    approved_by: Optional[str] = None
    photos: list[ReraPhoto] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None


class CreateReraFilingRequest(BaseModel):
    """Create RERA filing request."""
    quarter: int = Field(..., ge=1, le=4)
    year: int
    form_type: Literal["QPR", "APR", "other"]
    construction_progress_percent: float = Field(..., ge=0, le=100)
    financial_progress_percent: float = Field(..., ge=0, le=100)
    escrow_utilization_percent: float = Field(..., ge=0, le=100)
    units_sold: int
    area_sold_sqft: float
    revenue_realized_inr: float


class UpdateReraFilingRequest(BaseModel):
    """Update RERA filing request."""
    quarter: Optional[int] = Field(None, ge=1, le=4)
    year: Optional[int] = None
    form_type: Optional[Literal["QPR", "APR", "other"]] = None
    construction_progress_percent: Optional[float] = Field(None, ge=0, le=100)
    financial_progress_percent: Optional[float] = Field(None, ge=0, le=100)
    escrow_utilization_percent: Optional[float] = Field(None, ge=0, le=100)
    units_sold: Optional[int] = None
    area_sold_sqft: Optional[float] = None
    revenue_realized_inr: Optional[float] = None
    compliance_status: Optional[ComplianceStatus] = None


class EscrowCheckResponse(BaseModel):
    """Escrow compliance check response."""
    compliant: bool
    percentage: float
    alert_level: Literal["green", "amber", "red"]
    message: str


class PdfGenerationResponse(BaseModel):
    """PDF generation response."""
    task_id: str
    status: Literal["queued", "processing", "completed", "failed"]
    download_url: Optional[str] = None


class ReraThresholdInput(BaseModel):
    """RERA threshold calculator input."""
    project_type: Literal["residential", "commercial"]
    num_units: Optional[int] = None
    plot_area_sqm: Optional[float] = None
    built_up_area_sqm: Optional[float] = None
    num_basements: int = 0
    num_floors: int = 0
    state: str


class ReraThresholdResult(BaseModel):
    """RERA threshold calculation result."""
    applicable: bool
    reason: str
    state_regulation: dict
    next_steps: list[str]


class Form3CertificationInput(BaseModel):
    """Form 3 certification input."""
    project_id: str
    architect_name: str
    architect_registration: str
    completion_percentage: float
    work_items_completed: list[str]
    inspection_date: str
    remarks: Optional[str] = None


class Form3Certification(BaseModel):
    """Form 3 certification model."""
    id: str
    project_id: str
    filing_id: Optional[str] = None
    architect_name: str
    architect_registration: str
    completion_percentage: float
    work_items_completed: list[str]
    inspection_date: str
    remarks: Optional[str] = None
    certificate_url: Optional[str] = None
    status: str = "draft"  # draft, submitted, approved
    created_by: str
    created_at: datetime = Field(default_factory=datetime.utcnow)