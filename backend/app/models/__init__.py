"""Pydantic models for the NirmanSetu API."""
from .user import User, UserRole, AuthTokens, LoginCredentials, Company
from .project import Project, ProjectType, ProjectStatus, EscrowAccount
from .worker import Worker, WorkerCategory, WorkerStatus, BankAccount
from .rera import ReraFiling, ReraPhoto, ComplianceStatus
from .contractor import Contractor, ContractorStatus, ContractorDocument
from .compliance import (
    ComplianceItem, ComplianceChecklistResponse, ComplianceEvent, ComplianceCalendarResponse,
    BocwRegistration, BocwRegistrationCreate,
    BocwCessCalculation, BocwCessCalculationCreate,
    ClraRegistration, ClraRegistrationCreate
)
from .financial import (
    PaymentRequisition, PaymentRequisitionCreate,
    FinancialTransaction, FinancialTransactionCreate,
    CostControlData, CostControlSummary,
    FundFlow, EscrowTransaction
)
from .documents import Document, DocumentCreate, DocumentFolder, DocumentFolderCreate, DocumentWorkflow, DocumentWorkflowCreate
from .common import Address, ApiResponse, PaginatedResponse
from .bocw import (
    BocwCessInput, BocwCessCalculation, ApprovingAuthority, CessCalculationBreakdown,
    BocwWorkerEnrollment, BocwWelfareScheme, WorkerWelfareBenefit, NinetyDayCertificate,
    CreateBocwEnrollmentDTO, ApplyForWelfareBenefitDTO, Generate90DayCertificateDTO,
    WorkPeriod, BocwEligibility
)
from .clra import (
    FormXVI_MusterRoll, FormXVII_WagesRegister, FormXVIII_CombinedRegister,
    FormV_ContractorLicense, FormXV_ServiceCertificate, CLRAComplianceStatus,
    CreateMusterRollDTO, CreateWagesRegisterDTO, CreateServiceCertificateDTO,
    MusterRollWorkerEntry, AttendanceEntry, WageEntry, WageDeductions
)

__all__ = [
    # User
    "User",
    "UserRole",
    "AuthTokens",
    "LoginCredentials",
    "Company",
    # Project
    "Project",
    "ProjectType",
    "ProjectStatus",
    "EscrowAccount",
    # Worker
    "Worker",
    "WorkerCategory",
    "WorkerStatus",
    "BankAccount",
    # RERA
    "ReraFiling",
    "ReraPhoto",
    "ComplianceStatus",
    # Contractor
    "Contractor",
    "ContractorStatus",
    "ContractorDocument",
    # Compliance
    "ComplianceItem",
    "ComplianceChecklistResponse",
    "ComplianceEvent",
    "ComplianceCalendarResponse",
    "BocwRegistration",
    "BocwRegistrationCreate",
    "BocwCessCalculation",
    "BocwCessCalculationCreate",
    "ClraRegistration",
    "ClraRegistrationCreate",
    # Financial
    "PaymentRequisition",
    "PaymentRequisitionCreate",
    "FinancialTransaction",
    "FinancialTransactionCreate",
    "CostControlData",
    "CostControlSummary",
    "FundFlow",
    "EscrowTransaction",
    # Documents
    "Document",
    "DocumentCreate",
    "DocumentFolder",
    "DocumentFolderCreate",
    "DocumentWorkflow",
    "DocumentWorkflowCreate",
    # BOCW
    "BocwCessInput",
    "BocwCessCalculation",
    "ApprovingAuthority",
    "CessCalculationBreakdown",
    "BocwWorkerEnrollment",
    "BocwWelfareScheme",
    "WorkerWelfareBenefit",
    "NinetyDayCertificate",
    "CreateBocwEnrollmentDTO",
    "ApplyForWelfareBenefitDTO",
    "Generate90DayCertificateDTO",
    "WorkPeriod",
    "BocwEligibility",
    # CLRA
    "FormXVI_MusterRoll",
    "FormXVII_WagesRegister",
    "FormXVIII_CombinedRegister",
    "FormV_ContractorLicense",
    "FormXV_ServiceCertificate",
    "CLRAComplianceStatus",
    "CreateMusterRollDTO",
    "CreateWagesRegisterDTO",
    "CreateServiceCertificateDTO",
    "MusterRollWorkerEntry",
    "AttendanceEntry",
    "WageEntry",
    "WageDeductions",
    # Common
    "Address",
    "ApiResponse",
    "PaginatedResponse",
]