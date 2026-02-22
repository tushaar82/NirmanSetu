import { apiClient } from "./client";
import type { 
  ReraFiling, 
  ReraPhoto,
  ApiResponse, 
  PaginatedResponse 
} from "@/types";

export interface CreateReraFilingRequest {
  quarter: number;
  year: number;
  formType: "QPR" | "APR" | "other";
  constructionProgressPercent: number;
  financialProgressPercent: number;
  escrowUtilizationPercent: number;
  unitsSold: number;
  areaSoldSqft: number;
  revenueRealizedInr: number;
}

export interface UpdateReraFilingRequest extends Partial<CreateReraFilingRequest> {
  complianceStatus?: string;
}

export interface EscrowCheckResponse {
  compliant: boolean;
  percentage: number;
  alertLevel: "green" | "amber" | "red";
  message: string;
}

export interface PdfGenerationResponse {
  taskId: string;
  status: "queued" | "processing" | "completed" | "failed";
  downloadUrl?: string;
}

export const reraApi = {
  /**
   * Get all RERA filings for a project
   */
  getFilings: async (projectId: string): Promise<ApiResponse<PaginatedResponse<ReraFiling>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ReraFiling>>>(
      `/rera/projects/${projectId}/filings`
    );
    return response.data;
  },

  /**
   * Get a single RERA filing
   */
  getFiling: async (filingId: string): Promise<ApiResponse<ReraFiling>> => {
    const response = await apiClient.get<ApiResponse<ReraFiling>>(`/rera/filings/${filingId}`);
    return response.data;
  },

  /**
   * Create a new RERA filing
   */
  createFiling: async (projectId: string, data: CreateReraFilingRequest): Promise<ApiResponse<ReraFiling>> => {
    const response = await apiClient.post<ApiResponse<ReraFiling>>(
      `/rera/projects/${projectId}/filings`,
      data
    );
    return response.data;
  },

  /**
   * Update a RERA filing
   */
  updateFiling: async (filingId: string, data: UpdateReraFilingRequest): Promise<ApiResponse<ReraFiling>> => {
    const response = await apiClient.patch<ApiResponse<ReraFiling>>(`/rera/filings/${filingId}`, data);
    return response.data;
  },

  /**
   * Submit a filing for approval
   */
  submitFiling: async (filingId: string): Promise<ApiResponse<ReraFiling>> => {
    const response = await apiClient.post<ApiResponse<ReraFiling>>(`/rera/filings/${filingId}/submit`);
    return response.data;
  },

  /**
   * Generate PDF for a filing
   */
  generatePdf: async (filingId: string): Promise<ApiResponse<PdfGenerationResponse>> => {
    const response = await apiClient.post<ApiResponse<PdfGenerationResponse>>(
      `/rera/filings/${filingId}/generate-pdf`
    );
    return response.data;
  },

  /**
   * Check PDF generation status
   */
  getPdfStatus: async (filingId: string, taskId: string): Promise<ApiResponse<PdfGenerationResponse>> => {
    const response = await apiClient.get<ApiResponse<PdfGenerationResponse>>(
      `/rera/filings/${filingId}/pdf-status`,
      { params: { task_id: taskId } }
    );
    return response.data;
  },

  /**
   * Upload progress photos for a filing
   */
  uploadPhoto: async (
    filingId: string, 
    file: File, 
    photoType: string,
    metadata?: Record<string, unknown>
  ): Promise<ApiResponse<ReraPhoto>> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("photo_type", photoType);
    if (metadata) {
      formData.append("metadata", JSON.stringify(metadata));
    }

    const response = await apiClient.post<ApiResponse<ReraPhoto>>(
      `/rera/filings/${filingId}/photos`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  /**
   * Check escrow compliance (70% rule)
   */
  checkEscrowCompliance: async (filingId: string): Promise<ApiResponse<EscrowCheckResponse>> => {
    const response = await apiClient.get<ApiResponse<EscrowCheckResponse>>(
      `/rera/filings/${filingId}/escrow-check`
    );
    return response.data;
  },

  /**
   * Generate QPR package (PDF + photos as ZIP)
   */
  generateQprPackage: async (filingId: string): Promise<ApiResponse<{ taskId: string }>> => {
    const response = await apiClient.post<ApiResponse<{ taskId: string }>>(
      `/rera/filings/${filingId}/generate-package`
    );
    return response.data;
  },

  /**
   * Get QPR package download URL
   */
  getQprPackageUrl: async (filingId: string): Promise<ApiResponse<{ downloadUrl: string; expiresAt: string }>> => {
    const response = await apiClient.get<ApiResponse<{ downloadUrl: string; expiresAt: string }>>(
      `/rera/filings/${filingId}/package-url`
    );
    return response.data;
  },

  /**
   * Get RERA jurisdictions (state-wise RERA info)
   */
  getJurisdictions: async (): Promise<ApiResponse<Array<{
    id: string;
    stateName: string;
    reraName: string;
    website: string;
    qprDueDates: string[];
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      id: string;
      stateName: string;
      reraName: string;
      website: string;
      qprDueDates: string[];
    }>>>("/rera/jurisdictions");
    return response.data;
  },
};
