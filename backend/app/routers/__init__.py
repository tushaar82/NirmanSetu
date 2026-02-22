"""API routers for NirmanSetu."""
from .auth import router as auth_router
from .projects import router as projects_router
from .workers import router as workers_router
from .contractors import router as contractors_router
from .rera import router as rera_router
from .compliance import router as compliance_router
from .financial import router as financial_router
from .documents import router as documents_router
from .dashboard import router as dashboard_router
from .ai import router as ai_router
from .attendance import router as attendance_router
from .dpr import router as dpr_router
from .labour_welfare import router as labour_welfare_router
from .payments import router as payments_router
from .cost_control import router as cost_control_router
from .approval_matrix import router as approval_matrix_router
from .tax_exposure import router as tax_exposure_router
from .dpdp import router as dpdp_router
from .project_health import router as project_health_router
from .rera_tools import router as rera_tools_router
from .bocw import router as bocw_router
from .clra import router as clra_router

__all__ = [
    "auth_router",
    "projects_router",
    "workers_router",
    "contractors_router",
    "rera_router",
    "compliance_router",
    "financial_router",
    "documents_router",
    "dashboard_router",
    "ai_router",
    "attendance_router",
    "dpr_router",
    "labour_welfare_router",
    "payments_router",
    "cost_control_router",
    "approval_matrix_router",
    "tax_exposure_router",
    "dpdp_router",
    "project_health_router",
    "rera_tools_router",
    "bocw_router",
    "clra_router",
]   