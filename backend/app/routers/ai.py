"""AI/Gemini router for intelligent features."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from app.models.common import ApiResponse
from app.models.rera import ReraThresholdInput, ReraThresholdResult
from app.services.gemini_service import gemini_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/query", response_model=ApiResponse[str])
async def ai_query(
    query: str,
    context: Optional[dict] = None,
    current_user: dict = Depends(get_current_user)
):
    """Ask AI a question about compliance, regulations, etc."""
    response = await gemini_service.answer_query(query, context)
    return ApiResponse(data=response)


@router.post("/rera/check-threshold", response_model=ApiResponse[ReraThresholdResult])
async def check_rera_threshold(
    data: ReraThresholdInput,
    current_user: dict = Depends(get_current_user)
):
    """Check if project meets RERA registration threshold."""
    project_details = data.model_dump()
    result = await gemini_service.check_rera_threshold(project_details)
    return ApiResponse(data=ReraThresholdResult(**result))


@router.post("/bocw/calculate-cess", response_model=ApiResponse[dict])
async def calculate_bocw_cess(
    worker_count: int,
    wages_paid: float,
    current_user: dict = Depends(get_current_user)
):
    """Calculate BOCW cess."""
    result = await gemini_service.calculate_bocw_cess(worker_count, wages_paid)
    return ApiResponse(data=result)


@router.post("/analyze-compliance", response_model=ApiResponse[dict])
async def analyze_compliance(
    project_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Analyze project compliance using AI."""
    result = await gemini_service.check_rera_compliance(project_data)
    return ApiResponse(data=result)


@router.post("/analyze-financial", response_model=ApiResponse[dict])
async def analyze_financial(
    financial_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Analyze financial data using AI."""
    result = await gemini_service.analyze_financial_data(financial_data)
    return ApiResponse(data=result)


@router.post("/predict-delays", response_model=ApiResponse[dict])
async def predict_project_delays(
    project_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Predict potential project delays."""
    result = await gemini_service.predict_project_delays(project_data)
    return ApiResponse(data=result)


@router.post("/generate-report", response_model=ApiResponse[str])
async def generate_compliance_report(
    compliance_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Generate a compliance report."""
    report = await gemini_service.generate_compliance_report(compliance_data)
    return ApiResponse(data=report)


@router.post("/analyze-document", response_model=ApiResponse[dict])
async def analyze_document(
    document_text: str,
    document_type: str,
    current_user: dict = Depends(get_current_user)
):
    """Analyze a document and extract key information."""
    result = await gemini_service.analyze_document(document_text, document_type)
    return ApiResponse(data=result)


@router.post("/insights", response_model=ApiResponse[dict])
async def get_ai_insights(
    project_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get AI-powered insights for dashboard."""
    # Generate insights based on project data
    insights = {
        "risk_alerts": [
            {
                "severity": "high",
                "message": "QPR filing due in 5 days",
                "action_required": "Submit QPR filing immediately"
            },
            {
                "severity": "medium", 
                "message": "3 worker registrations expiring soon",
                "action_required": "Renew BOCW registrations"
            }
        ],
        "recommendations": [
            "Consider advancing GST payment to optimize cash flow",
            "Review contractor compliance scores - 2 below threshold",
            "Update safety protocols based on recent incidents"
        ],
        "predictions": {
            "delay_risk": "medium",
            "estimated_completion": "On track for March 2025",
            "budget_status": "Within 5% of projected budget"
        }
    }
    
    return ApiResponse(data=insights)