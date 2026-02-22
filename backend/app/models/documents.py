"""Documents-related Pydantic models."""
from typing import Optional, List, Dict, Any
from datetime import date
from pydantic import BaseModel, Field


class Document(BaseModel):
    """Document model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    folderId: Optional[str] = None
    name: str
    description: Optional[str] = None
    type: str  # contract, invoice, permit, drawing, report, image, other
    mimeType: str
    size: int
    storagePath: str
    downloadUrl: str
    thumbnailUrl: Optional[str] = None
    tags: List[str] = []
    status: str = "active"  # active, archived, deleted
    uploadedBy: str
    uploadedByName: str
    uploadedAt: Optional[str] = None
    version: int = 1
    versions: List[Dict[str, Any]] = []  # Version history
    approvalStatus: Optional[str] = None  # pending, approved, rejected
    approvedBy: Optional[str] = None
    approvedAt: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None  # OCR data, extracted info
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class DocumentCreate(BaseModel):
    """Create document."""
    projectId: Optional[str] = None
    folderId: Optional[str] = None
    name: str
    description: Optional[str] = None
    type: str
    tags: List[str] = []


class DocumentFolder(BaseModel):
    """Document folder model."""
    id: str
    companyId: Optional[str] = None
    projectId: Optional[str] = None
    name: str
    description: Optional[str] = None
    parentId: Optional[str] = None
    path: str  # Full folder path
    documentCount: int = 0
    createdBy: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class DocumentFolderCreate(BaseModel):
    """Create document folder."""
    projectId: Optional[str] = None
    name: str
    description: Optional[str] = None
    parentId: Optional[str] = None


class DocumentWorkflow(BaseModel):
    """Document approval workflow."""
    id: str
    companyId: Optional[str] = None
    documentId: str
    documentName: str
    workflowType: str  # approval, review, verification
    approvers: List[Dict[str, Any]]  # List of approver objects with role
    status: str  # pending, in_progress, approved, rejected
    currentStep: int = 0
    initiatedBy: str
    initiatedByName: str
    initiatedAt: Optional[str] = None
    approvedBy: Optional[str] = None
    approvedByName: Optional[str] = None
    approvedAt: Optional[str] = None
    approvalComments: Optional[str] = None
    rejectedBy: Optional[str] = None
    rejectedByName: Optional[str] = None
    rejectedAt: Optional[str] = None
    rejectionReason: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class DocumentWorkflowCreate(BaseModel):
    """Create document workflow."""
    documentId: str
    workflowType: str = "approval"
    approvers: List[Dict[str, Any]]


class DocumentVersion(BaseModel):
    """Document version."""
    version: int
    storagePath: str
    downloadUrl: str
    size: int
    uploadedBy: str
    uploadedAt: str
    changeNotes: Optional[str] = None


class DocumentTemplate(BaseModel):
    """Document template model."""
    id: str
    companyId: Optional[str] = None
    name: str
    description: Optional[str] = None
    category: str  # contract, letter, form, report, other
    mimeType: str
    storagePath: str
    downloadUrl: str
    variables: List[Dict[str, Any]]  # Template variables
    isDefault: bool = False
    createdBy: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None