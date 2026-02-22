"""Google Gemini AI service for NirmanSetu."""
import json
from typing import Optional, Dict, Any, List

import google.generativeai as genai
from google.generativeai.types import HarmCategory, HarmBlockThreshold

from app.config import settings


class GeminiService:
    """Service for Google Gemini AI operations."""
    
    _instance = None
    _initialized = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if GeminiService._initialized:
            return
        
        self._initialize_gemini()
        GeminiService._initialized = True
    
    def _initialize_gemini(self):
        """Initialize Gemini AI."""
        if not settings.GEMINI_API_KEY:
            print("WARNING: Gemini API key not configured. AI features will return mock responses.")
            self.model = None
            return
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        
        # Set up the model
        self.model = genai.GenerativeModel(
            model_name=settings.GEMINI_MODEL,
            safety_settings={
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            }
        )
    
    async def generate_text(self, prompt: str, temperature: float = 0.7) -> str:
        """Generate text using Gemini."""
        if self.model is None:
            return "[MOCK RESPONSE] AI service not configured. This is a development mode response."
        
        try:
            response = await self.model.generate_content_async(
                prompt,
                generation_config={
                    "temperature": temperature,
                    "max_output_tokens": 2048,
                }
            )
            return response.text
        except Exception as e:
            return f"Error generating text: {str(e)}"
    
    async def analyze_document(self, document_text: str, document_type: str) -> Dict[str, Any]:
        """Analyze a document and extract key information."""
        if self.model is None:
            return {
                "document_type": document_type,
                "key_entities": [],
                "summary": "[MOCK] AI service not configured. Development mode response.",
                "compliance_status": "unknown",
                "action_items": []
            }
        
        prompt = f"""
        Analyze the following {document_type} document and extract key information.
        Return the result as a JSON object with these fields:
        - document_type: the type of document
        - key_entities: list of important entities (names, numbers, dates)
        - summary: brief summary of the document
        - compliance_status: whether it appears compliant or has issues
        - action_items: list of required actions if any
        
        Document:
        {document_text}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            # Try to parse as JSON
            text = response.text
            # Remove markdown code blocks if present
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "error": str(e),
                "document_type": document_type,
                "summary": "Could not analyze document",
            }
    
    async def check_rera_compliance(self, project_data: Dict[str, Any]) -> Dict[str, Any]:
        """Check RERA compliance for a project."""
        if self.model is None:
            return {
                "compliance_score": 75,
                "issues": ["[MOCK] AI service not configured"],
                "recommendations": ["Configure Gemini API for real analysis"],
                "risk_level": "medium"
            }
        
        prompt = f"""
        Analyze the following RERA project data for compliance issues.
        Return a JSON object with:
        - compliance_score: number between 0-100
        - issues: list of compliance issues found
        - recommendations: list of recommended actions
        - risk_level: "low", "medium", or "high"
        
        Project Data:
        {json.dumps(project_data, indent=2)}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "compliance_score": 0,
                "issues": [f"Error analyzing compliance: {str(e)}"],
                "recommendations": [],
                "risk_level": "high"
            }
    
    async def analyze_financial_data(self, financial_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze financial data and provide insights."""
        if self.model is None:
            return {
                "tax_exposure": 0,
                "gst_analysis": "[MOCK] AI service not configured",
                "tds_analysis": "[MOCK] AI service not configured",
                "cost_optimization": ["Configure Gemini API for real analysis"],
                "risk_alerts": []
            }
        
        prompt = f"""
        Analyze the following financial data for a construction project.
        Return a JSON object with:
        - tax_exposure: estimated tax liability
        - gst_analysis: GST-related insights
        - tds_analysis: TDS-related insights  
        - cost_optimization: suggestions for cost optimization
        - risk_alerts: any financial risks identified
        
        Financial Data:
        {json.dumps(financial_data, indent=2)}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "error": str(e),
                "tax_exposure": 0,
                "risk_alerts": ["Could not analyze financial data"]
            }
    
    async def predict_project_delays(self, project_data: Dict[str, Any]) -> Dict[str, Any]:
        """Predict potential project delays based on current data."""
        if self.model is None:
            return {
                "delay_risk": "low",
                "estimated_delay_days": 0,
                "risk_factors": ["[MOCK] AI service not configured"],
                "mitigation_suggestions": ["Configure Gemini API for real analysis"],
                "critical_path_items": []
            }
        
        prompt = f"""
        Analyze the following project data and predict potential delays.
        Return a JSON object with:
        - delay_risk: "low", "medium", or "high"
        - estimated_delay_days: predicted delay in days
        - risk_factors: list of factors contributing to delay risk
        - mitigation_suggestions: list of actions to prevent delays
        - critical_path_items: items that could impact timeline
        
        Project Data:
        {json.dumps(project_data, indent=2)}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "delay_risk": "unknown",
                "estimated_delay_days": 0,
                "risk_factors": [f"Error in prediction: {str(e)}"],
                "mitigation_suggestions": [],
                "critical_path_items": []
            }
    
    async def generate_compliance_report(self, compliance_data: Dict[str, Any]) -> str:
        """Generate a compliance report."""
        if self.model is None:
            return "[MOCK] Compliance Report\n\nAI service not configured. This is a development mode response.\n\nConfigure Gemini API for real report generation."
        
        prompt = f"""
        Generate a comprehensive compliance report based on the following data.
        Format it as a professional report with sections for:
        - Executive Summary
        - Compliance Status by Category (RERA, Labour, Tax, Safety)
        - Key Findings
        - Action Items
        - Recommendations
        
        Compliance Data:
        {json.dumps(compliance_data, indent=2)}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            return response.text
        except Exception as e:
            return f"Error generating report: {str(e)}"
    
    async def answer_query(self, query: str, context: Optional[Dict[str, Any]] = None) -> str:
        """Answer a user query with optional context."""
        if self.model is None:
            return "[MOCK] AI service not configured. Development mode response. Configure Gemini API for real answers."
        
        context_str = ""
        if context:
            context_str = f"\nContext:\n{json.dumps(context, indent=2)}"
        
        prompt = f"""
        You are NirmanSetu AI, an assistant for construction project compliance in India.
        Answer the following query about construction compliance, RERA, labour laws, or taxation.
        Be concise and accurate. If you don't know something, say so.{context_str}
        
        Query: {query}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            return response.text
        except Exception as e:
            return f"Error processing query: {str(e)}"
    
    async def calculate_bocw_cess(self, worker_count: int, wages_paid: float) -> Dict[str, Any]:
        """Calculate BOCW cess based on inputs."""
        if self.model is None:
            return {
                "cess_rate": "1%",
                "cess_amount": round(wages_paid * 0.01, 2),
                "calculation_basis": "[MOCK] 1% of cost of construction (AI not configured)",
                "due_date": "End of current quarter",
                "payment_mode": "Online via BOCW portal",
                "penalty_for_delay": "Interest @ 12% per annum"
            }
        
        prompt = f"""
        Calculate BOCW (Building and Other Construction Workers) cess for:
        - Number of workers: {worker_count}
        - Total wages paid: ₹{wages_paid}
        
        Return a JSON object with:
        - cess_rate: applicable cess rate
        - cess_amount: calculated cess amount
        - calculation_basis: explanation of calculation
        - due_date: when payment is due
        - payment_mode: how to pay
        - penalty_for_delay: penalty if not paid on time
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "cess_rate": "1%",
                "cess_amount": wages_paid * 0.01,
                "calculation_basis": "1% of cost of construction (approximated from wages)",
                "error": str(e)
            }
    
    async def check_rera_threshold(self, project_details: Dict[str, Any]) -> Dict[str, Any]:
        """Check if project meets RERA registration threshold."""
        if self.model is None:
            return {
                "rera_applicable": True,
                "threshold_criteria": "[MOCK] >500 sq meters or >8 units",
                "state_specific_rules": "[MOCK] Development mode - configure AI for real analysis",
                "registration_required_by": "Before project launch",
                "penalty_for_non_compliance": "Up to 10% of project cost",
                "next_steps": ["Configure Gemini API for real threshold analysis"]
            }
        
        prompt = f"""
        Check if the following construction project requires RERA registration.
        Consider the specific state regulations mentioned.
        
        Return a JSON object with:
        - rera_applicable: true/false
        - threshold_criteria: which threshold(s) triggered applicability
        - state_specific_rules: applicable state-specific regulations
        - registration_required_by: deadline for registration
        - penalty_for_non_compliance: penalties if not registered
        - next_steps: recommended actions
        
        Project Details:
        {json.dumps(project_details, indent=2)}
        """
        
        try:
            response = await self.model.generate_content_async(prompt)
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            return json.loads(text.strip())
        except Exception as e:
            return {
                "rera_applicable": True,
                "threshold_criteria": ["Could not determine automatically"],
                "error": str(e),
                "next_steps": ["Consult RERA authority for your state"]
            }


# Global instance
gemini_service = GeminiService()