/**
 * CLRA (Contract Labour Regulation and Abolition) API
 * Statutory Forms: XVI (Muster Roll), XVII (Wages Register), XVIII, V, XV
 */

import { apiClient } from "./client";
import type { 
  FormXVI_MusterRoll,
  FormXVII_WagesRegister,
  FormXVIII_CombinedRegister,
  FormV_ContractorLicense,
  FormXV_ServiceCertificate,
  CLRAComplianceStatus,
  CreateMusterRollDTO,
  CreateWagesRegisterDTO,
  CreateServiceCertificateDTO,
  ApiResponse,
  PaginatedResponse
} from "@/types";

// Form XVI - Muster Roll API
export const musterRollApi = {
  /**
   * Get all muster rolls for a project/contractor
   */
  getAll: async (params?: { projectId?: string; contractorId?: string; monthYear?: string }): 
    Promise<ApiResponse<PaginatedResponse<FormXVI_MusterRoll>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FormXVI_MusterRoll>>>(
      "/clra/muster-rolls",
      { params }
    );
    return response.data;
  },

  /**
   * Get muster roll by ID
   */
  getById: async (musterRollId: string): Promise<ApiResponse<FormXVI_MusterRoll>> => {
    const response = await apiClient.get<ApiResponse<FormXVI_MusterRoll>>(
      `/clra/muster-rolls/${musterRollId}`
    );
    return response.data;
  },

  /**
   * Get muster roll for specific month
   */
  getByMonth: async (projectId: string, contractorId: string, monthYear: string): 
    Promise<ApiResponse<FormXVI_MusterRoll>> => {
    const response = await apiClient.get<ApiResponse<FormXVI_MusterRoll>>(
      `/clra/muster-rolls/month`,
      { params: { projectId, contractorId, monthYear } }
    );
    return response.data;
  },

  /**
   * Create new muster roll
   */
  create: async (data: CreateMusterRollDTO): Promise<ApiResponse<FormXVI_MusterRoll>> => {
    const response = await apiClient.post<ApiResponse<FormXVI_MusterRoll>>(
      "/clra/muster-rolls",
      data
    );
    return response.data;
  },

  /**
   * Update muster roll attendance
   */
  updateAttendance: async (musterRollId: string, attendanceData: Array<{
    workerId: string;
    day: number;
    status: string;
    overtimeHours?: number;
  }>): Promise<ApiResponse<FormXVI_MusterRoll>> => {
    const response = await apiClient.patch<ApiResponse<FormXVI_MusterRoll>>(
      `/clra/muster-rolls/${musterRollId}/attendance`,
      { attendance: attendanceData }
    );
    return response.data;
  },

  /**
   * Mark muster roll as displayed at site
   */
  markAsDisplayed: async (musterRollId: string, data: {
    displayedFrom: string;
    displayedUntil: string;
  }): Promise<ApiResponse<FormXVI_MusterRoll>> => {
    const response = await apiClient.patch<ApiResponse<FormXVI_MusterRoll>>(
      `/clra/muster-rolls/${musterRollId}/display`,
      data
    );
    return response.data;
  },

  /**
   * Generate PDF for muster roll
   */
  generatePdf: async (musterRollId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.post<ApiResponse<{ pdfUrl: string }>>(
      `/clra/muster-rolls/${musterRollId}/generate-pdf`
    );
    return response.data;
  },

  /**
   * Get attendance summary for a worker
   */
  getWorkerAttendance: async (workerId: string, params?: { from?: string; to?: string }): 
    Promise<ApiResponse<{
      totalDays: number;
      daysPresent: number;
      daysAbsent: number;
      restDays: number;
      leaveDays: number;
      overtimeHours: number;
      monthlyBreakdown: Array<{
        monthYear: string;
        daysPresent: number;
        daysAbsent: number;
        overtimeHours: number;
      }>;
    }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalDays: number;
      daysPresent: number;
      daysAbsent: number;
      restDays: number;
      leaveDays: number;
      overtimeHours: number;
      monthlyBreakdown: Array<{
        monthYear: string;
        daysPresent: number;
        daysAbsent: number;
        overtimeHours: number;
      }>;
    }>>(`/clra/workers/${workerId}/attendance`, { params });
    return response.data;
  },
};

// Form XVII - Wages Register API
export const wagesRegisterApi = {
  /**
   * Get all wages registers
   */
  getAll: async (params?: { projectId?: string; contractorId?: string; period?: string }): 
    Promise<ApiResponse<PaginatedResponse<FormXVII_WagesRegister>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FormXVII_WagesRegister>>>(
      "/clra/wages-registers",
      { params }
    );
    return response.data;
  },

  /**
   * Get wages register by ID
   */
  getById: async (registerId: string): Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.get<ApiResponse<FormXVII_WagesRegister>>(
      `/clra/wages-registers/${registerId}`
    );
    return response.data;
  },

  /**
   * Get wages register for specific period
   */
  getByPeriod: async (projectId: string, contractorId: string, from: string, to: string): 
    Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.get<ApiResponse<FormXVII_WagesRegister>>(
      `/clra/wages-registers/period`,
      { params: { projectId, contractorId, from, to } }
    );
    return response.data;
  },

  /**
   * Create new wages register
   */
  create: async (data: CreateWagesRegisterDTO): Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.post<ApiResponse<FormXVII_WagesRegister>>(
      "/clra/wages-registers",
      data
    );
    return response.data;
  },

  /**
   * Calculate wages from attendance data
   */
  calculateWages: async (registerId: string, calculationData: {
    basicWageRate: number;
    dearnessAllowanceRate: number;
    overtimeRate: number;
  }): Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.post<ApiResponse<FormXVII_WagesRegister>>(
      `/clra/wages-registers/${registerId}/calculate`,
      calculationData
    );
    return response.data;
  },

  /**
   * Update wage entry with deductions
   */
  updateWageEntry: async (registerId: string, entryId: string, data: {
    basicWages?: number;
    dearnessAllowance?: number;
    overtimeEarnings?: number;
    otherAllowances?: number;
    deductions?: {
      pf?: number;
      esi?: number;
      advance?: number;
      fines?: number;
      damageOrLoss?: number;
      other?: number;
    };
    netWagesPaid?: number;
    signatureOrThumbImpression?: string;
  }): Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.patch<ApiResponse<FormXVII_WagesRegister>>(
      `/clra/wages-registers/${registerId}/entries/${entryId}`,
      data
    );
    return response.data;
  },

  /**
   * Record payment acknowledgment
   */
  recordPayment: async (registerId: string, entryId: string, data: {
    dateOfPayment: string;
    signatureOrThumbImpression?: string;
    paymentMode: 'cash' | 'bank_transfer' | 'cheque';
  }): Promise<ApiResponse<FormXVII_WagesRegister>> => {
    const response = await apiClient.patch<ApiResponse<FormXVII_WagesRegister>>(
      `/clra/wages-registers/${registerId}/entries/${entryId}/payment`,
      data
    );
    return response.data;
  },

  /**
   * Generate PDF for wages register
   */
  generatePdf: async (registerId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.post<ApiResponse<{ pdfUrl: string }>>(
      `/clra/wages-registers/${registerId}/generate-pdf`
    );
    return response.data;
  },
};

// Form V - Contractor License API
export const contractorLicenseApi = {
  /**
   * Get all contractor licenses
   */
  getAll: async (params?: { projectId?: string; contractorId?: string }): 
    Promise<ApiResponse<PaginatedResponse<FormV_ContractorLicense>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FormV_ContractorLicense>>>(
      "/clra/licenses",
      { params }
    );
    return response.data;
  },

  /**
   * Get license by ID
   */
  getById: async (licenseId: string): Promise<ApiResponse<FormV_ContractorLicense>> => {
    const response = await apiClient.get<ApiResponse<FormV_ContractorLicense>>(
      `/clra/licenses/${licenseId}`
    );
    return response.data;
  },

  /**
   * Create contractor license (Form V)
   */
  create: async (data: Omit<FormV_ContractorLicense, 'id' | 'createdAt' | 'updatedAt'>): 
    Promise<ApiResponse<FormV_ContractorLicense>> => {
    const response = await apiClient.post<ApiResponse<FormV_ContractorLicense>>(
      "/clra/licenses",
      data
    );
    return response.data;
  },

  /**
   * Renew contractor license
   */
  renew: async (licenseId: string, data: {
    certificateValidFrom: string;
    certificateValidTo: string;
    licenseNumber: string;
  }): Promise<ApiResponse<FormV_ContractorLicense>> => {
    const response = await apiClient.post<ApiResponse<FormV_ContractorLicense>>(
      `/clra/licenses/${licenseId}/renew`,
      data
    );
    return response.data;
  },

  /**
   * Generate PDF for Form V
   */
  generatePdf: async (licenseId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.post<ApiResponse<{ pdfUrl: string }>>(
      `/clra/licenses/${licenseId}/generate-pdf`
    );
    return response.data;
  },
};

// Form XV - Service Certificate API
export const serviceCertificateApi = {
  /**
   * Get all service certificates
   */
  getAll: async (params?: { workerId?: string; projectId?: string }): 
    Promise<ApiResponse<PaginatedResponse<FormXV_ServiceCertificate>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FormXV_ServiceCertificate>>>(
      "/clra/service-certificates",
      { params }
    );
    return response.data;
  },

  /**
   * Get service certificate by ID
   */
  getById: async (certificateId: string): Promise<ApiResponse<FormXV_ServiceCertificate>> => {
    const response = await apiClient.get<ApiResponse<FormXV_ServiceCertificate>>(
      `/clra/service-certificates/${certificateId}`
    );
    return response.data;
  },

  /**
   * Create service certificate
   */
  create: async (data: CreateServiceCertificateDTO): Promise<ApiResponse<FormXV_ServiceCertificate>> => {
    const response = await apiClient.post<ApiResponse<FormXV_ServiceCertificate>>(
      "/clra/service-certificates",
      data
    );
    return response.data;
  },

  /**
   * Generate PDF for service certificate
   */
  generatePdf: async (certificateId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.post<ApiResponse<{ pdfUrl: string }>>(
      `/clra/service-certificates/${certificateId}/generate-pdf`
    );
    return response.data;
  },
};

// CLRA Compliance Status API
export const clraComplianceApi = {
  /**
   * Get CLRA compliance status for project
   */
  getStatus: async (projectId: string, contractorId?: string): 
    Promise<ApiResponse<CLRAComplianceStatus>> => {
    const params = contractorId ? { contractorId } : undefined;
    const response = await apiClient.get<ApiResponse<CLRAComplianceStatus>>(
      `/clra/projects/${projectId}/compliance`,
      { params }
    );
    return response.data;
  },

  /**
   * Get compliance summary across all projects
   */
  getSummary: async (): Promise<ApiResponse<{
    totalProjects: number;
    compliant: number;
    partial: number;
    nonCompliant: number;
    violations: Array<{
      projectId: string;
      projectName: string;
      violation: string;
      severity: 'low' | 'medium' | 'high';
    }>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalProjects: number;
      compliant: number;
      partial: number;
      nonCompliant: number;
      violations: Array<{
        projectId: string;
        projectName: string;
        violation: string;
        severity: 'low' | 'medium' | 'high';
      }>;
    }>>("/clra/compliance-summary");
    return response.data;
  },

  /**
   * Get upcoming renewals (Form V licenses)
   */
  getUpcomingRenewals: async (daysAhead: number = 30): 
    Promise<ApiResponse<Array<{
      licenseId: string;
      contractorName: string;
      projectName: string;
      expiryDate: string;
      daysRemaining: number;
    }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      licenseId: string;
      contractorName: string;
      projectName: string;
      expiryDate: string;
      daysRemaining: number;
    }>>>("/clra/upcoming-renewals", { params: { daysAhead } });
    return response.data;
  },
};

// Combined export
export const clraApi = {
  musterRoll: musterRollApi,
  wagesRegister: wagesRegisterApi,
  license: contractorLicenseApi,
  serviceCertificate: serviceCertificateApi,
  compliance: clraComplianceApi,
};

// Convenience API for CLRA Forms (Form XVI, Form XVII)
export const clraFormsApi = {
  getFormXVI: musterRollApi.getAll.bind(musterRollApi),
  getFormXVII: wagesRegisterApi.getAll.bind(wagesRegisterApi),
};
