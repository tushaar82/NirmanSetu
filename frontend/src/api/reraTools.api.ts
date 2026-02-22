/**
 * RERA Tools API
 * Threshold Calculator, Form 3 Certification, and Escrow Management
 */

import { apiClient } from "./client";
import type { 
  ReraThresholdInput, 
  ReraThresholdResult,
  Form3Certification,
  EscrowAccountStatus,
  CreateForm3CertificationDTO,
  UpdateForm3CertificationDTO,
  ApiResponse,
  PaginatedResponse
} from "@/types";

// Threshold Calculator API
export const reraThresholdApi = {
  /**
   * Calculate RERA registration threshold for a project
   */
  calculateThreshold: async (input: ReraThresholdInput): Promise<ApiResponse<ReraThresholdResult>> => {
    const response = await apiClient.post<ApiResponse<ReraThresholdResult>>(
      "/rera-tools/threshold-calculator",
      input
    );
    return response.data;
  },

  /**
   * Get threshold history for a company
   */
  getThresholdHistory: async (companyId: string): Promise<ApiResponse<ReraThresholdResult[]>> => {
    const response = await apiClient.get<ApiResponse<ReraThresholdResult[]>>(
      `/rera-tools/threshold-history/${companyId}`
    );
    return response.data;
  },
};

// Form 3 Certification API
export const form3CertificationApi = {
  /**
   * Get all Form 3 certifications for a project
   */
  getAll: async (projectId: string): Promise<ApiResponse<PaginatedResponse<Form3Certification>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Form3Certification>>>(
      `/rera-tools/projects/${projectId}/form3`
    );
    return response.data;
  },

  /**
   * Get a single Form 3 certification
   */
  getById: async (certificationId: string): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.get<ApiResponse<Form3Certification>>(
      `/rera-tools/form3/${certificationId}`
    );
    return response.data;
  },

  /**
   * Get Form 3 certification for a specific quarter
   */
  getByQuarter: async (projectId: string, quarter: number, year: number): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.get<ApiResponse<Form3Certification>>(
      `/rera-tools/projects/${projectId}/form3/quarter`,
      { params: { quarter, year } }
    );
    return response.data;
  },

  /**
   * Create a new Form 3 certification
   */
  create: async (data: CreateForm3CertificationDTO): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.post<ApiResponse<Form3Certification>>(
      "/rera-tools/form3",
      data
    );
    return response.data;
  },

  /**
   * Update a Form 3 certification
   */
  update: async (certificationId: string, data: UpdateForm3CertificationDTO): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.patch<ApiResponse<Form3Certification>>(
      `/rera-tools/form3/${certificationId}`,
      data
    );
    return response.data;
  },

  /**
   * Submit Form 3 for CA verification
   */
  submitForVerification: async (certificationId: string): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.post<ApiResponse<Form3Certification>>(
      `/rera-tools/form3/${certificationId}/submit`
    );
    return response.data;
  },

  /**
   * CA verifies and signs Form 3
   */
  caVerify: async (certificationId: string, caDetails: {
    caName: string;
    caRegistrationNumber: string;
    caFirmName: string;
    caUdin: string;
  }): Promise<ApiResponse<Form3Certification>> => {
    const response = await apiClient.post<ApiResponse<Form3Certification>>(
      `/rera-tools/form3/${certificationId}/ca-verify`,
      caDetails
    );
    return response.data;
  },

  /**
   * Generate PDF for Form 3
   */
  generatePdf: async (certificationId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.post<ApiResponse<{ pdfUrl: string }>>(
      `/rera-tools/form3/${certificationId}/generate-pdf`
    );
    return response.data;
  },

  /**
   * Preview Form 3 before submission (calculates withdrawal amount)
   */
  previewWithdrawal: async (projectId: string): Promise<ApiResponse<{
    totalCollections: number;
    reservedAmount: number;
    availableForWithdrawal: number;
    physicalProgressPercent: number;
    costIncurredToDate: number;
    maxWithdrawalAllowed: number;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalCollections: number;
      reservedAmount: number;
      availableForWithdrawal: number;
      physicalProgressPercent: number;
      costIncurredToDate: number;
      maxWithdrawalAllowed: number;
    }>>(`/rera-tools/projects/${projectId}/withdrawal-preview`);
    return response.data;
  },
};

// Escrow Management API
export const escrowApi = {
  /**
   * Get escrow account status for a project
   */
  getStatus: async (projectId: string): Promise<ApiResponse<EscrowAccountStatus>> => {
    const response = await apiClient.get<ApiResponse<EscrowAccountStatus>>(
      `/rera-tools/projects/${projectId}/escrow`
    );
    return response.data;
  },

  /**
   * Update escrow balance (manual entry or sync)
   */
  updateBalance: async (projectId: string, data: {
    currentBalance: number;
    totalCollections: number;
    totalWithdrawals: number;
  }): Promise<ApiResponse<EscrowAccountStatus>> => {
    const response = await apiClient.patch<ApiResponse<EscrowAccountStatus>>(
      `/rera-tools/projects/${projectId}/escrow`,
      data
    );
    return response.data;
  },

  /**
   * Record a collection (sale proceeds)
   */
  recordCollection: async (projectId: string, data: {
    amount: number;
    unitId?: string;
    buyerName: string;
    date: string;
    referenceNumber: string;
  }): Promise<ApiResponse<EscrowAccountStatus>> => {
    const response = await apiClient.post<ApiResponse<EscrowAccountStatus>>(
      `/rera-tools/projects/${projectId}/escrow/collections`,
      data
    );
    return response.data;
  },

  /**
   * Record a withdrawal (after Form 3 approval)
   */
  recordWithdrawal: async (projectId: string, data: {
    amount: number;
    form3CertificationId: string;
    purpose: string;
    date: string;
    referenceNumber: string;
  }): Promise<ApiResponse<EscrowAccountStatus>> => {
    const response = await apiClient.post<ApiResponse<EscrowAccountStatus>>(
      `/rera-tools/projects/${projectId}/escrow/withdrawals`,
      data
    );
    return response.data;
  },

  /**
   * Get escrow transaction history
   */
  getTransactionHistory: async (projectId: string, params?: {
    startDate?: string;
    endDate?: string;
    type?: 'collection' | 'withdrawal';
  }): Promise<ApiResponse<PaginatedResponse<{
    id: string;
    type: 'collection' | 'withdrawal';
    amount: number;
    date: string;
    referenceNumber: string;
    description: string;
    balanceAfter: number;
  }>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<{
      id: string;
      type: 'collection' | 'withdrawal';
      amount: number;
      date: string;
      referenceNumber: string;
      description: string;
      balanceAfter: number;
    }>>>(`/rera-tools/projects/${projectId}/escrow/transactions`, { params });
    return response.data;
  },

  /**
   * Check 70:30 compliance
   */
  checkCompliance: async (projectId: string): Promise<ApiResponse<{
    compliant: boolean;
    currentPercentage: number;
    requiredPercentage: number;
    shortfall: number;
    alertLevel: 'green' | 'amber' | 'red';
    message: string;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      compliant: boolean;
      currentPercentage: number;
      requiredPercentage: number;
      shortfall: number;
      alertLevel: 'green' | 'amber' | 'red';
      message: string;
    }>>(`/rera-tools/projects/${projectId}/escrow/compliance-check`);
    return response.data;
  },
};

// Combined export
export const reraToolsApi = {
  threshold: reraThresholdApi,
  form3: form3CertificationApi,
  escrow: escrowApi,
};
