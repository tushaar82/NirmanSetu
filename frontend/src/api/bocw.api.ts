/**
 * BOCW (Building and Other Construction Workers) API
 * Welfare Cess Calculator, Worker Enrollment, and Welfare Benefits
 */

import { apiClient } from "./client";
import type { 
  BocwCessCalculation,
  BocwCessInput,
  BocwWorkerEnrollment,
  WorkerWelfareBenefit,
  NinetyDayCertificate,
  BocwWelfareScheme,
  CreateBocwEnrollmentDTO,
  ApplyForWelfareBenefitDTO,
  Generate90DayCertificateDTO,
  ApiResponse,
  PaginatedResponse
} from "@/types";

// BOCW Cess Calculator API
export const bocwCessApi = {
  /**
   * Calculate BOCW welfare cess for a project
   */
  calculate: async (input: BocwCessInput): Promise<ApiResponse<BocwCessCalculation>> => {
    const response = await apiClient.post<ApiResponse<BocwCessCalculation>>(
      "/bocw/cess-calculate",
      input
    );
    return response.data;
  },

  /**
   * Get cess calculation for a project
   */
  getByProject: async (projectId: string): Promise<ApiResponse<BocwCessCalculation>> => {
    const response = await apiClient.get<ApiResponse<BocwCessCalculation>>(
      `/bocw/projects/${projectId}/cess`
    );
    return response.data;
  },

  /**
   * Record cess payment
   */
  recordPayment: async (projectId: string, data: {
    amount: number;
    paymentDate: string;
    challanNumber: string;
    approvingAuthority: string;
    documentPath?: string;
  }): Promise<ApiResponse<BocwCessCalculation>> => {
    const response = await apiClient.post<ApiResponse<BocwCessCalculation>>(
      `/bocw/projects/${projectId}/cess/payment`,
      data
    );
    return response.data;
  },

  /**
   * Get cess payment history
   */
  getPaymentHistory: async (projectId: string): Promise<ApiResponse<Array<{
    id: string;
    amount: number;
    paymentDate: string;
    challanNumber: string;
    status: 'paid' | 'pending' | 'overdue';
    penaltyAmount: number;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      id: string;
      amount: number;
      paymentDate: string;
      challanNumber: string;
      status: 'paid' | 'pending' | 'overdue';
      penaltyAmount: number;
    }>>>(`/bocw/projects/${projectId}/cess/payments`);
    return response.data;
  },
};

// Worker Enrollment API
export const bocwEnrollmentApi = {
  /**
   * Get all BOCW enrollments
   */
  getAll: async (params?: { projectId?: string; status?: string }): Promise<ApiResponse<PaginatedResponse<BocwWorkerEnrollment>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<BocwWorkerEnrollment>>>(
      "/bocw/enrollments",
      { params }
    );
    return response.data;
  },

  /**
   * Get enrollment by ID
   */
  getById: async (enrollmentId: string): Promise<ApiResponse<BocwWorkerEnrollment>> => {
    const response = await apiClient.get<ApiResponse<BocwWorkerEnrollment>>(
      `/bocw/enrollments/${enrollmentId}`
    );
    return response.data;
  },

  /**
   * Get enrollment by worker ID
   */
  getByWorker: async (workerId: string): Promise<ApiResponse<BocwWorkerEnrollment>> => {
    const response = await apiClient.get<ApiResponse<BocwWorkerEnrollment>>(
      `/bocw/enrollments/worker/${workerId}`
    );
    return response.data;
  },

  /**
   * Create new enrollment
   */
  create: async (data: CreateBocwEnrollmentDTO): Promise<ApiResponse<BocwWorkerEnrollment>> => {
    const response = await apiClient.post<ApiResponse<BocwWorkerEnrollment>>(
      "/bocw/enrollments",
      data
    );
    return response.data;
  },

  /**
   * Update enrollment status
   */
  updateStatus: async (enrollmentId: string, status: BocwWorkerEnrollment['status']): Promise<ApiResponse<BocwWorkerEnrollment>> => {
    const response = await apiClient.patch<ApiResponse<BocwWorkerEnrollment>>(
      `/bocw/enrollments/${enrollmentId}/status`,
      { status }
    );
    return response.data;
  },

  /**
   * Check 90-day eligibility for a worker
   */
  checkEligibility: async (workerId: string): Promise<ApiResponse<{
    eligible: boolean;
    daysWorkedInLast12Months: number;
    workHistory: Array<{
      projectId: string;
      projectName: string;
      daysWorked: number;
      period: string;
    }>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      eligible: boolean;
      daysWorkedInLast12Months: number;
      workHistory: Array<{
        projectId: string;
        projectName: string;
        daysWorked: number;
        period: string;
      }>;
    }>>(`/bocw/workers/${workerId}/eligibility`);
    return response.data;
  },

  /**
   * Get workers pending 90-day certification
   */
  getPendingCertification: async (projectId?: string): Promise<ApiResponse<BocwWorkerEnrollment[]>> => {
    const params = projectId ? { projectId } : undefined;
    const response = await apiClient.get<ApiResponse<BocwWorkerEnrollment[]>>(
      "/bocw/enrollments/pending-certification",
      { params }
    );
    return response.data;
  },
};

// Welfare Benefits API
export const welfareBenefitsApi = {
  /**
   * Get all BOCW welfare schemes
   */
  getSchemes: async (): Promise<ApiResponse<BocwWelfareScheme[]>> => {
    const response = await apiClient.get<ApiResponse<BocwWelfareScheme[]>>("/bocw/schemes");
    return response.data;
  },

  /**
   * Get scheme by ID
   */
  getSchemeById: async (schemeId: string): Promise<ApiResponse<BocwWelfareScheme>> => {
    const response = await apiClient.get<ApiResponse<BocwWelfareScheme>>(
      `/bocw/schemes/${schemeId}`
    );
    return response.data;
  },

  /**
   * Get eligible schemes for a worker
   */
  getEligibleSchemes: async (workerId: string): Promise<ApiResponse<BocwWelfareScheme[]>> => {
    const response = await apiClient.get<ApiResponse<BocwWelfareScheme[]>>(
      `/bocw/workers/${workerId}/eligible-schemes`
    );
    return response.data;
  },

  /**
   * Apply for a welfare benefit
   */
  apply: async (data: ApplyForWelfareBenefitDTO): Promise<ApiResponse<WorkerWelfareBenefit>> => {
    const response = await apiClient.post<ApiResponse<WorkerWelfareBenefit>>(
      "/bocw/benefits/apply",
      data
    );
    return response.data;
  },

  /**
   * Get benefit applications
   */
  getApplications: async (params?: { 
    workerId?: string; 
    status?: string;
    schemeType?: string;
  }): Promise<ApiResponse<PaginatedResponse<WorkerWelfareBenefit>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<WorkerWelfareBenefit>>>(
      "/bocw/benefits/applications",
      { params }
    );
    return response.data;
  },

  /**
   * Get benefit application by ID
   */
  getApplicationById: async (applicationId: string): Promise<ApiResponse<WorkerWelfareBenefit>> => {
    const response = await apiClient.get<ApiResponse<WorkerWelfareBenefit>>(
      `/bocw/benefits/applications/${applicationId}`
    );
    return response.data;
  },

  /**
   * Update benefit application status
   */
  updateApplicationStatus: async (applicationId: string, data: {
    status: WorkerWelfareBenefit['status'];
    remarks?: string;
    disbursementDate?: string;
    bankReference?: string;
  }): Promise<ApiResponse<WorkerWelfareBenefit>> => {
    const response = await apiClient.patch<ApiResponse<WorkerWelfareBenefit>>(
      `/bocw/benefits/applications/${applicationId}`,
      data
    );
    return response.data;
  },

  /**
   * Get benefit statistics for a project
   */
  getStatistics: async (projectId: string): Promise<ApiResponse<{
    totalEnrolled: number;
    totalBenefitsApplied: number;
    totalBenefitsDisbursed: number;
    totalAmountDisbursed: number;
    bySchemeType: Record<string, { applied: number; disbursed: number; amount: number }>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalEnrolled: number;
      totalBenefitsApplied: number;
      totalBenefitsDisbursed: number;
      totalAmountDisbursed: number;
      bySchemeType: Record<string, { applied: number; disbursed: number; amount: number }>;
    }>>(`/bocw/projects/${projectId}/benefits/statistics`);
    return response.data;
  },
};

// 90-Day Certificate API
export const ninetyDayCertificateApi = {
  /**
   * Generate 90-day work certificate
   */
  generate: async (data: Generate90DayCertificateDTO): Promise<ApiResponse<NinetyDayCertificate>> => {
    const response = await apiClient.post<ApiResponse<NinetyDayCertificate>>(
      "/bocw/certificates/90day",
      data
    );
    return response.data;
  },

  /**
   * Get certificates for a worker
   */
  getByWorker: async (workerId: string): Promise<ApiResponse<NinetyDayCertificate[]>> => {
    const response = await apiClient.get<ApiResponse<NinetyDayCertificate[]>>(
      `/bocw/workers/${workerId}/certificates`
    );
    return response.data;
  },

  /**
   * Get certificate by ID
   */
  getById: async (certificateId: string): Promise<ApiResponse<NinetyDayCertificate>> => {
    const response = await apiClient.get<ApiResponse<NinetyDayCertificate>>(
      `/bocw/certificates/${certificateId}`
    );
    return response.data;
  },

  /**
   * Download certificate PDF
   */
  downloadPdf: async (certificateId: string): Promise<ApiResponse<{ pdfUrl: string }>> => {
    const response = await apiClient.get<ApiResponse<{ pdfUrl: string }>>(
      `/bocw/certificates/${certificateId}/download`
    );
    return response.data;
  },

  /**
   * Verify certificate
   */
  verify: async (certificateId: string): Promise<ApiResponse<NinetyDayCertificate>> => {
    const response = await apiClient.post<ApiResponse<NinetyDayCertificate>>(
      `/bocw/certificates/${certificateId}/verify`
    );
    return response.data;
  },
};

// Combined export
export const bocwApi = {
  cess: bocwCessApi,
  enrollment: bocwEnrollmentApi,
  benefits: welfareBenefitsApi,
  certificates: ninetyDayCertificateApi,
};
