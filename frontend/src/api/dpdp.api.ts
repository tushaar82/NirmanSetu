/**
 * DPDP (Digital Personal Data Protection) Act API
 * Consent Management and Data Privacy Compliance
 */

import { apiClient } from "./client";
import type { 
  ConsentRecord,
  AadhaarData,
  DataProcessingRecord,
  DataBreachRecord,
  DataPrincipalRequest,
  SDFComplianceStatus,
  ConsentNoticeTemplate,
  CreateConsentRecordDTO,
  UpdateConsentDTO,
  CreateDataBreachRecordDTO,
  CreateDataPrincipalRequestDTO,
  ApiResponse,
  PaginatedResponse
} from "@/types";

// Consent Management API
export const consentApi = {
  /**
   * Get all consent records
   */
  getAll: async (params?: { 
    principalId?: string; 
    principalType?: string; 
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<ConsentRecord>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ConsentRecord>>>(
      "/dpdp/consent",
      { params }
    );
    return response.data;
  },

  /**
   * Get consent by ID
   */
  getById: async (consentId: string): Promise<ApiResponse<ConsentRecord>> => {
    const response = await apiClient.get<ApiResponse<ConsentRecord>>(
      `/dpdp/consent/${consentId}`
    );
    return response.data;
  },

  /**
   * Get active consent for a data principal
   */
  getActiveConsent: async (principalId: string, principalType: string): 
    Promise<ApiResponse<ConsentRecord>> => {
    const response = await apiClient.get<ApiResponse<ConsentRecord>>(
      `/dpdp/consent/active`,
      { params: { principalId, principalType } }
    );
    return response.data;
  },

  /**
   * Create new consent record
   */
  create: async (data: CreateConsentRecordDTO): Promise<ApiResponse<ConsentRecord>> => {
    const response = await apiClient.post<ApiResponse<ConsentRecord>>(
      "/dpdp/consent",
      data
    );
    return response.data;
  },

  /**
   * Update consent (partial withdrawal or modification)
   */
  update: async (consentId: string, data: UpdateConsentDTO): Promise<ApiResponse<ConsentRecord>> => {
    const response = await apiClient.patch<ApiResponse<ConsentRecord>>(
      `/dpdp/consent/${consentId}`,
      data
    );
    return response.data;
  },

  /**
   * Withdraw consent completely
   */
  withdraw: async (consentId: string, reason?: string): Promise<ApiResponse<ConsentRecord>> => {
    const response = await apiClient.post<ApiResponse<ConsentRecord>>(
      `/dpdp/consent/${consentId}/withdraw`,
      { reason }
    );
    return response.data;
  },

  /**
   * Get consent analytics
   */
  getAnalytics: async (): Promise<ApiResponse<{
    totalConsents: number;
    activeConsents: number;
    withdrawnConsents: number;
    byPrincipalType: Record<string, number>;
    byPurpose: Record<string, number>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalConsents: number;
      activeConsents: number;
      withdrawnConsents: number;
      byPrincipalType: Record<string, number>;
      byPurpose: Record<string, number>;
    }>>("/dpdp/consent/analytics");
    return response.data;
  },
};

// Aadhaar Masking API
export const aadhaarApi = {
  /**
   * Store Aadhaar with masking
   */
  store: async (data: {
    principalId: string;
    principalType: string;
    aadhaarNumber: string;
    consentId: string;
  }): Promise<ApiResponse<AadhaarData>> => {
    const response = await apiClient.post<ApiResponse<AadhaarData>>(
      "/dpdp/aadhaar",
      data
    );
    return response.data;
  },

  /**
   * Get masked Aadhaar
   */
  getMasked: async (principalId: string, principalType: string): 
    Promise<ApiResponse<{ maskedAadhaar: string; isVerified: boolean }>> => {
    const response = await apiClient.get<ApiResponse<{ maskedAadhaar: string; isVerified: boolean }>>(
      `/dpdp/aadhaar/masked`,
      { params: { principalId, principalType } }
    );
    return response.data;
  },

  /**
   * Verify Aadhaar
   */
  verify: async (aadhaarId: string, method: 'otp' | 'biometric' | 'offline_xml', 
    verificationData: Record<string, string>): Promise<ApiResponse<AadhaarData>> => {
    const response = await apiClient.post<ApiResponse<AadhaarData>>(
      `/dpdp/aadhaar/${aadhaarId}/verify`,
      { method, ...verificationData }
    );
    return response.data;
  },

  /**
   * Get access logs for Aadhaar
   */
  getAccessLogs: async (aadhaarId: string): Promise<ApiResponse<AadhaarData['accessLog']>> => {
    const response = await apiClient.get<ApiResponse<AadhaarData['accessLog']>>(
      `/dpdp/aadhaar/${aadhaarId}/logs`
    );
    return response.data;
  },

  /**
   * Delete Aadhaar data (Right to Erasure)
   */
  delete: async (aadhaarId: string, reason: string): Promise<ApiResponse<{ success: boolean }>> => {
    const response = await apiClient.delete<ApiResponse<{ success: boolean }>>(
      `/dpdp/aadhaar/${aadhaarId}`,
      { data: { reason } }
    );
    return response.data;
  },
};

// Data Breach API
export const dataBreachApi = {
  /**
   * Get all data breach records
   */
  getAll: async (params?: { status?: string; severity?: string }): 
    Promise<ApiResponse<PaginatedResponse<DataBreachRecord>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<DataBreachRecord>>>(
      "/dpdp/breaches",
      { params }
    );
    return response.data;
  },

  /**
   * Get breach by ID
   */
  getById: async (breachId: string): Promise<ApiResponse<DataBreachRecord>> => {
    const response = await apiClient.get<ApiResponse<DataBreachRecord>>(
      `/dpdp/breaches/${breachId}`
    );
    return response.data;
  },

  /**
   * Report new data breach
   */
  report: async (data: CreateDataBreachRecordDTO): Promise<ApiResponse<DataBreachRecord>> => {
    const response = await apiClient.post<ApiResponse<DataBreachRecord>>(
      "/dpdp/breaches",
      data
    );
    return response.data;
  },

  /**
   * Update breach status
   */
  updateStatus: async (breachId: string, data: {
    status: DataBreachRecord['status'];
    containmentMeasures?: string[];
    mitigationMeasures?: string[];
  }): Promise<ApiResponse<DataBreachRecord>> => {
    const response = await apiClient.patch<ApiResponse<DataBreachRecord>>(
      `/dpdp/breaches/${breachId}`,
      data
    );
    return response.data;
  },

  /**
   * Notify DPDP Board
   */
  notifyBoard: async (breachId: string): Promise<ApiResponse<DataBreachRecord>> => {
    const response = await apiClient.post<ApiResponse<DataBreachRecord>>(
      `/dpdp/breaches/${breachId}/notify-board`
    );
    return response.data;
  },

  /**
   * Notify affected principals
   */
  notifyPrincipals: async (breachId: string): Promise<ApiResponse<DataBreachRecord>> => {
    const response = await apiClient.post<ApiResponse<DataBreachRecord>>(
      `/dpdp/breaches/${breachId}/notify-principals`
    );
    return response.data;
  },

  /**
   * Get pending breach notifications (for 72-hour compliance)
   */
  getPendingNotifications: async (): Promise<ApiResponse<DataBreachRecord[]>> => {
    const response = await apiClient.get<ApiResponse<DataBreachRecord[]>>(
      "/dpdp/breaches/pending-notifications"
    );
    return response.data;
  },
};

// Data Principal Rights API
export const dprApi = {
  /**
   * Get all data principal requests (DPRs)
   */
  getAll: async (params?: { status?: string; requestType?: string }): 
    Promise<ApiResponse<PaginatedResponse<DataPrincipalRequest>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<DataPrincipalRequest>>>(
      "/dpdp/dpr",
      { params }
    );
    return response.data;
  },

  /**
   * Get DPR by ID
   */
  getById: async (requestId: string): Promise<ApiResponse<DataPrincipalRequest>> => {
    const response = await apiClient.get<ApiResponse<DataPrincipalRequest>>(
      `/dpdp/dpr/${requestId}`
    );
    return response.data;
  },

  /**
   * Create DPR (submitted by data principal)
   */
  create: async (data: CreateDataPrincipalRequestDTO): 
    Promise<ApiResponse<DataPrincipalRequest>> => {
    const response = await apiClient.post<ApiResponse<DataPrincipalRequest>>(
      "/dpdp/dpr",
      data
    );
    return response.data;
  },

  /**
   * Fulfill DPR (provide data/complete request)
   */
  fulfill: async (requestId: string, data: {
    responseDetails: string;
    dataProvided?: string;
    dataFormat?: 'json' | 'csv' | 'xml';
  }): Promise<ApiResponse<DataPrincipalRequest>> => {
    const response = await apiClient.post<ApiResponse<DataPrincipalRequest>>(
      `/dpdp/dpr/${requestId}/fulfill`,
      data
    );
    return response.data;
  },

  /**
   * Reject DPR
   */
  reject: async (requestId: string, reason: string): 
    Promise<ApiResponse<DataPrincipalRequest>> => {
    const response = await apiClient.post<ApiResponse<DataPrincipalRequest>>(
      `/dpdp/dpr/${requestId}/reject`,
      { rejectionReason: reason }
    );
    return response.data;
  },

  /**
   * Get pending DPRs (approaching 30-day deadline)
   */
  getPending: async (): Promise<ApiResponse<DataPrincipalRequest[]>> => {
    const response = await apiClient.get<ApiResponse<DataPrincipalRequest[]>>(
      "/dpdp/dpr/pending"
    );
    return response.data;
  },

  /**
   * Get DPR statistics
   */
  getStatistics: async (): Promise<ApiResponse<{
    totalRequests: number;
    fulfilled: number;
    rejected: number;
    pending: number;
    byType: Record<string, number>;
    averageResponseTime: number;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalRequests: number;
      fulfilled: number;
      rejected: number;
      pending: number;
      byType: Record<string, number>;
      averageResponseTime: number;
    }>>("/dpdp/dpr/statistics");
    return response.data;
  },
};

// SDF (Significant Data Fiduciary) Compliance API
export const sdfComplianceApi = {
  /**
   * Get SDF compliance status
   */
  getStatus: async (companyId: string): Promise<ApiResponse<SDFComplianceStatus>> => {
    const response = await apiClient.get<ApiResponse<SDFComplianceStatus>>(
      `/dpdp/sdf/${companyId}/status`
    );
    return response.data;
  },

  /**
   * Update SDF compliance requirements
   */
  updateRequirements: async (companyId: string, data: {
    requirements: Partial<SDFComplianceStatus['requirements']>;
  }): Promise<ApiResponse<SDFComplianceStatus>> => {
    const response = await apiClient.patch<ApiResponse<SDFComplianceStatus>>(
      `/dpdp/sdf/${companyId}/requirements`,
      data
    );
    return response.data;
  },

  /**
   * Appoint/Update Data Protection Officer
   */
  appointDPO: async (companyId: string, data: {
    name: string;
    email: string;
    phone: string;
  }): Promise<ApiResponse<SDFComplianceStatus>> => {
    const response = await apiClient.post<ApiResponse<SDFComplianceStatus>>(
      `/dpdp/sdf/${companyId}/dpo`,
      data
    );
    return response.data;
  },

  /**
   * Get audit history
   */
  getAuditHistory: async (companyId: string): Promise<ApiResponse<SDFComplianceStatus['auditReports']>> => {
    const response = await apiClient.get<ApiResponse<SDFComplianceStatus['auditReports']>>(
      `/dpdp/sdf/${companyId}/audits`
    );
    return response.data;
  },

  /**
   * Upload audit report
   */
  uploadAuditReport: async (companyId: string, data: {
    auditDate: string;
    auditorName: string;
    auditorFirm: string;
    reportPath: string;
  }): Promise<ApiResponse<SDFComplianceStatus>> => {
    const response = await apiClient.post<ApiResponse<SDFComplianceStatus>>(
      `/dpdp/sdf/${companyId}/audits`,
      data
    );
    return response.data;
  },
};

// Consent Notice Templates API
export const consentTemplatesApi = {
  /**
   * Get all consent notice templates
   */
  getAll: async (params?: { language?: string; principalType?: string }): 
    Promise<ApiResponse<ConsentNoticeTemplate[]>> => {
    const response = await apiClient.get<ApiResponse<ConsentNoticeTemplate[]>>(
      "/dpdp/templates",
      { params }
    );
    return response.data;
  },

  /**
   * Get template by ID
   */
  getById: async (templateId: string): Promise<ApiResponse<ConsentNoticeTemplate>> => {
    const response = await apiClient.get<ApiResponse<ConsentNoticeTemplate>>(
      `/dpdp/templates/${templateId}`
    );
    return response.data;
  },

  /**
   * Get template for principal type and language
   */
  getForPrincipal: async (principalType: string, language: string = 'en'): 
    Promise<ApiResponse<ConsentNoticeTemplate>> => {
    const response = await apiClient.get<ApiResponse<ConsentNoticeTemplate>>(
      `/dpdp/templates/for-principal`,
      { params: { principalType, language } }
    );
    return response.data;
  },

  /**
   * Create/update template
   */
  save: async (data: Partial<ConsentNoticeTemplate>): 
    Promise<ApiResponse<ConsentNoticeTemplate>> => {
    const response = await apiClient.post<ApiResponse<ConsentNoticeTemplate>>(
      "/dpdp/templates",
      data
    );
    return response.data;
  },
};

// Combined export
export const dpdpApi = {
  consent: consentApi,
  aadhaar: aadhaarApi,
  breach: dataBreachApi,
  dpr: dprApi,
  sdf: sdfComplianceApi,
  templates: consentTemplatesApi,
};
