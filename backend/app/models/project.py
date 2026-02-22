"""Project models."""
from typing import Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime

from .common import Address


ProjectType = Literal["residential", "commercial", "mixed_use", "industrial", "infrastructure"]
ProjectStatus = Literal["planning", "ongoing", "completed", "on_hold", "cancelled"]


class EscrowAccount(BaseModel):
    """Escrow account details."""
    account_number: str
    bank_name: str
    branch: str
    current_balance: float = 0.0
    total_collections: float = 0.0
    utilization_percent: float = 0.0


class Project(BaseModel):
    """Project model."""
    id: str
    company_id: str
    rera_project_id: str
    name: str
    location: Address
    project_type: ProjectType
    start_date: str  # ISO format date
    expected_completion: str  # ISO format date
    actual_completion: Optional[str] = None
    total_units: int
    total_area_sqft: float
    status: ProjectStatus = "planning"
    escrow_account_details: Optional[EscrowAccount] = None
    compliance_score: Optional[float] = None
    created_by: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None


class ProjectCreateRequest(BaseModel):
    """Create project request."""
    rera_project_id: str
    name: str
    location: Address
    project_type: ProjectType
    start_date: str
    expected_completion: str
    total_units: int = Field(..., gt=0)
    total_area_sqft: float = Field(..., gt=0)


class ProjectUpdateRequest(BaseModel):
    """Update project request."""
    rera_project_id: Optional[str] = None
    name: Optional[str] = None
    location: Optional[Address] = None
    project_type: Optional[ProjectType] = None
    start_date: Optional[str] = None
    expected_completion: Optional[str] = None
    actual_completion: Optional[str] = None
    total_units: Optional[int] = Field(None, gt=0)
    total_area_sqft: Optional[float] = Field(None, gt=0)
    status: Optional[ProjectStatus] = None


class ProjectFilters(BaseModel):
    """Project filters."""
    status: Optional[ProjectStatus] = None
    project_type: Optional[ProjectType] = None
    search: Optional[str] = None
    page: int = 1
    per_page: int = 20


class ComplianceSummary(BaseModel):
    """Project compliance summary."""
    overall_score: float
    rera_score: float
    labour_score: float
    financial_score: float
    ehs_score: float
    status: str