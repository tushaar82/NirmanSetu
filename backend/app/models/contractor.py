"""Contractor models."""
from typing import Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime

from .common import Address


ContractorStatus = Literal["active", "inactive", "blacklisted", "under_review"]


class ContractorDocument(BaseModel):
    """Contractor document."""
    id: str
    contractor_id: str
    document_type: Literal["license", "insurance", "gst", "pan", "pf", "esi", "safety", "other"]
    file_path: str
    document_number: Optional[str] = None
    valid_from: Optional[str] = None
    valid_to: Optional[str] = None
    verification_status: Literal["pending", "verified", "rejected"] = "pending"
    ai_confidence_score: Optional[float] = None
    verified_by: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Contractor(BaseModel):
    """Contractor model."""
    id: str
    company_id: str
    name: str
    license_number: str
    license_valid_from: str
    license_valid_to: str
    license_authority: str
    contact_details: dict = {
        "email": "",
        "phone": "",
        "address": None
    }
    pf_code: Optional[str] = None
    esi_code: Optional[str] = None
    gstin: Optional[str] = None
    pan: Optional[str] = None
    status: ContractorStatus = "active"
    compliance_score: Optional[float] = None
    documents: list[ContractorDocument] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None


class CreateContractorRequest(BaseModel):
    """Create contractor request."""
    name: str
    license_number: str
    license_valid_from: str
    license_valid_to: str
    license_authority: str
    email: str
    phone: str
    address: Address
    pf_code: Optional[str] = None
    esi_code: Optional[str] = None
    gstin: Optional[str] = None
    pan: Optional[str] = None


class UpdateContractorRequest(BaseModel):
    """Update contractor request."""
    name: Optional[str] = None
    license_number: Optional[str] = None
    license_valid_from: Optional[str] = None
    license_valid_to: Optional[str] = None
    license_authority: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[Address] = None
    pf_code: Optional[str] = None
    esi_code: Optional[str] = None
    gstin: Optional[str] = None
    pan: Optional[str] = None
    status: Optional[ContractorStatus] = None


class ContractorFilters(BaseModel):
    """Contractor filters."""
    status: Optional[ContractorStatus] = None
    search: Optional[str] = None
    page: int = 1
    per_page: int = 20