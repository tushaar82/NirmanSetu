/**
 * Tax Exposure Dashboard API
 * GST and TDS tracking for construction industry
 */

import { apiClient } from "./client";
import type { 
  TaxExposureDashboard,
  EmbeddedCostAnalysis,
  MonthlyTaxReturn,
  TaxAlert,
  RCMLiability,
  CalculateTaxExposureDTO,
  RecordRCMPaymentDTO,
  ClaimITCDTO,
  ApiResponse,
  PaginatedResponse
} from "@/types";

// Tax Exposure Dashboard API
export const taxExposureApi = {
  /**
   * Get tax exposure dashboard for a project
   */
  getDashboard: async (projectId: string, month?: number, year?: number): 
    Promise<ApiResponse<TaxExposureDashboard>> => {
    const params: Record<string, string | number> = {};
    if (month) params.month = month;
    if (year) params.year = year;
    
    const response = await apiClient.get<ApiResponse<TaxExposureDashboard>>(
      `/tax-exposure/projects/${projectId}`,
      { params: Object.keys(params).length > 0 ? params : undefined }
    );
    return response.data;
  },

  /**
   * Calculate tax exposure for a period
   */
  calculate: async (data: CalculateTaxExposureDTO): Promise<ApiResponse<TaxExposureDashboard>> => {
    const response = await apiClient.post<ApiResponse<TaxExposureDashboard>>(
      "/tax-exposure/calculate",
      data
    );
    return response.data;
  },

  /**
   * Get embedded cost analysis for residential projects
   */
  getEmbeddedCostAnalysis: async (projectId: string): Promise<ApiResponse<EmbeddedCostAnalysis>> => {
    const response = await apiClient.get<ApiResponse<EmbeddedCostAnalysis>>(
      `/tax-exposure/projects/${projectId}/embedded-costs`
    );
    return response.data;
  },

  /**
   * Update project GST classification (affordable/non-affordable/commercial)
   */
  updateGstClassification: async (projectId: string, data: {
    classification: 'affordable' | 'standard' | 'commercial' | 'infrastructure';
    carpetArea?: number;
    unitCost?: number;
  }): Promise<ApiResponse<{ success: boolean; message: string }>> => {
    const response = await apiClient.patch<ApiResponse<{ success: boolean; message: string }>>(
      `/tax-exposure/projects/${projectId}/gst-classification`,
      data
    );
    return response.data;
  },
};

// GST Returns API
export const gstReturnsApi = {
  /**
   * Get monthly return status
   */
  getMonthlyReturn: async (projectId: string, month: number, year: number): 
    Promise<ApiResponse<MonthlyTaxReturn>> => {
    const response = await apiClient.get<ApiResponse<MonthlyTaxReturn>>(
      `/tax-exposure/projects/${projectId}/returns`,
      { params: { month, year } }
    );
    return response.data;
  },

  /**
   * Get return history
   */
  getReturnHistory: async (projectId: string, fy?: string): 
    Promise<ApiResponse<MonthlyTaxReturn[]>> => {
    const params = fy ? { fy } : undefined;
    const response = await apiClient.get<ApiResponse<MonthlyTaxReturn[]>>(
      `/tax-exposure/projects/${projectId}/returns/history`,
      { params }
    );
    return response.data;
  },

  /**
   * File GSTR-1
   */
  fileGSTR1: async (projectId: string, data: {
    month: number;
    year: number;
    ackNumber: string;
    taxPaid: number;
    filedDate: string;
  }): Promise<ApiResponse<MonthlyTaxReturn>> => {
    const response = await apiClient.post<ApiResponse<MonthlyTaxReturn>>(
      `/tax-exposure/projects/${projectId}/returns/gstr1`,
      data
    );
    return response.data;
  },

  /**
   * File GSTR-3B
   */
  fileGSTR3B: async (projectId: string, data: {
    month: number;
    year: number;
    ackNumber: string;
    taxPaid: number;
    interestPaid: number;
    lateFee: number;
    filedDate: string;
  }): Promise<ApiResponse<MonthlyTaxReturn>> => {
    const response = await apiClient.post<ApiResponse<MonthlyTaxReturn>>(
      `/tax-exposure/projects/${projectId}/returns/gstr3b`,
      data
    );
    return response.data;
  },
};

// RCM (Reverse Charge Mechanism) API
export const rcmApi = {
  /**
   * Get all RCM liabilities
   */
  getLiabilities: async (params?: { projectId?: string; status?: string }): 
    Promise<ApiResponse<PaginatedResponse<RCMLiability>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<RCMLiability>>>(
      "/tax-exposure/rcm/liabilities",
      { params }
    );
    return response.data;
  },

  /**
   * Get RCM liability by ID
   */
  getById: async (rcmId: string): Promise<ApiResponse<RCMLiability>> => {
    const response = await apiClient.get<ApiResponse<RCMLiability>>(
      `/tax-exposure/rcm/liabilities/${rcmId}`
    );
    return response.data;
  },

  /**
   * Identify new RCM liability (when purchasing from unregistered supplier)
   */
  identifyLiability: async (data: {
    projectId: string;
    supplierName: string;
    supplierGstin?: string;
    description: string;
    hsnSacCode: string;
    taxableValue: number;
    gstRate: number;
    invoiceDate: string;
    invoiceNumber: string;
  }): Promise<ApiResponse<RCMLiability>> => {
    const response = await apiClient.post<ApiResponse<RCMLiability>>(
      "/tax-exposure/rcm/liabilities",
      data
    );
    return response.data;
  },

  /**
   * Record RCM payment
   */
  recordPayment: async (rcmId: string, data: RecordRCMPaymentDTO): 
    Promise<ApiResponse<RCMLiability>> => {
    const response = await apiClient.post<ApiResponse<RCMLiability>>(
      `/tax-exposure/rcm/liabilities/${rcmId}/payment`,
      data
    );
    return response.data;
  },

  /**
   * Claim ITC on RCM
   */
  claimITC: async (rcmId: string, data: ClaimITCDTO): Promise<ApiResponse<RCMLiability>> => {
    const response = await apiClient.post<ApiResponse<RCMLiability>>(
      `/tax-exposure/rcm/liabilities/${rcmId}/claim-itc`,
      data
    );
    return response.data;
  },

  /**
   * Get pending RCM liabilities
   */
  getPending: async (projectId?: string): Promise<ApiResponse<RCMLiability[]>> => {
    const params = projectId ? { projectId } : undefined;
    const response = await apiClient.get<ApiResponse<RCMLiability[]>>(
      "/tax-exposure/rcm/liabilities/pending",
      { params }
    );
    return response.data;
  },

  /**
   * Get RCM summary for a project
   */
  getSummary: async (projectId: string): Promise<ApiResponse<{
    totalLiability: number;
    paid: number;
    pending: number;
    itcClaimed: number;
    itcPending: number;
    byCategory: Record<string, { liability: number; paid: number }>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalLiability: number;
      paid: number;
      pending: number;
      itcClaimed: number;
      itcPending: number;
      byCategory: Record<string, { liability: number; paid: number }>;
    }>>(`/tax-exposure/projects/${projectId}/rcm-summary`);
    return response.data;
  },
};

// Tax Alerts API
export const taxAlertsApi = {
  /**
   * Get all tax alerts
   */
  getAll: async (params?: { projectId?: string; type?: string; severity?: string }): 
    Promise<ApiResponse<PaginatedResponse<TaxAlert>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<TaxAlert>>>(
      "/tax-exposure/alerts",
      { params }
    );
    return response.data;
  },

  /**
   * Get alert by ID
   */
  getById: async (alertId: string): Promise<ApiResponse<TaxAlert>> => {
    const response = await apiClient.get<ApiResponse<TaxAlert>>(
      `/tax-exposure/alerts/${alertId}`
    );
    return response.data;
  },

  /**
   * Acknowledge alert
   */
  acknowledge: async (alertId: string): Promise<ApiResponse<TaxAlert>> => {
    const response = await apiClient.post<ApiResponse<TaxAlert>>(
      `/tax-exposure/alerts/${alertId}/acknowledge`
    );
    return response.data;
  },

  /**
   * Get critical alerts requiring action
   */
  getCritical: async (): Promise<ApiResponse<TaxAlert[]>> => {
    const response = await apiClient.get<ApiResponse<TaxAlert[]>>(
      "/tax-exposure/alerts/critical"
    );
    return response.data;
  },

  /**
   * Get upcoming deadlines
   */
  getUpcomingDeadlines: async (daysAhead: number = 7): Promise<ApiResponse<Array<{
    id: string;
    type: 'gst' | 'tds';
    description: string;
    dueDate: string;
    daysRemaining: number;
    amount?: number;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      id: string;
      type: 'gst' | 'tds';
      description: string;
      dueDate: string;
      daysRemaining: number;
      amount?: number;
    }>>>("/tax-exposure/upcoming-deadlines", { params: { daysAhead } });
    return response.data;
  },
};

// TDS API
export const tdsApi = {
  /**
   * Get TDS summary for a project
   */
  getSummary: async (projectId: string, quarter?: number, fy?: string): Promise<ApiResponse<{
    section194C: { deducted: number; payable: number };
    section194J: { deducted: number; payable: number };
    section194I: { deducted: number; payable: number };
    totalDeducted: number;
    totalPayable: number;
    shortfall: number;
  }>> => {
    const params: Record<string, number | string> = {};
    if (quarter) params.quarter = quarter;
    if (fy) params.fy = fy;
    
    const response = await apiClient.get<ApiResponse<{
      section194C: { deducted: number; payable: number };
      section194J: { deducted: number; payable: number };
      section194I: { deducted: number; payable: number };
      totalDeducted: number;
      totalPayable: number;
      shortfall: number;
    }>>(`/tax-exposure/projects/${projectId}/tds-summary`, { params });
    return response.data;
  },

  /**
   * Get TDS transactions
   */
  getTransactions: async (params?: { 
    projectId?: string; 
    section?: string; 
    quarter?: number; 
    fy?: string;
  }): Promise<ApiResponse<PaginatedResponse<{
    id: string;
    payeeName: string;
    payeePan?: string;
    payeeType: string;
    amount: number;
    tdsRate: number;
    tdsAmount: number;
    date: string;
    quarter: number;
    fy: string;
    status: string;
  }>>> => {
    const response = await apiClient.get(
      "/tax-exposure/tds/transactions",
      { params }
    );
    return response.data as ApiResponse<PaginatedResponse<{
      id: string;
      payeeName: string;
      payeePan?: string;
      payeeType: string;
      amount: number;
      tdsRate: number;
      tdsAmount: number;
      date: string;
      quarter: number;
      fy: string;
      status: string;
    }>>;
  },

  /**
   * File TDS return (26Q)
   */
  file26Q: async (projectId: string, data: {
    quarter: number;
    fy: string;
    ackNumber: string;
    totalTaxDeposited: number;
    filedDate: string;
  }): Promise<ApiResponse<{ success: boolean; message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ success: boolean; message: string }>>(
      `/tax-exposure/projects/${projectId}/tds/26q`,
      data
    );
    return response.data;
  },
};

// Combined export
export const taxExposureDashboardApi = {
  dashboard: taxExposureApi,
  gstReturns: gstReturnsApi,
  rcm: rcmApi,
  alerts: taxAlertsApi,
  tds: tdsApi,
};
