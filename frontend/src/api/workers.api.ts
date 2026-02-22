import { apiClient } from "./client";
import type { 
  Worker, 
  WageCalculation,
  ApiResponse, 
  PaginatedResponse 
} from "@/types";

export interface CreateWorkerRequest {
  contractorId: string;
  projectId: string;
  name: string;
  fatherName?: string;
  dateOfBirth?: string;
  gender: "male" | "female" | "other";
  category: string;
  designation: string;
  aadhaarMask?: string;
  panEncrypted?: string;
  bankAccount?: {
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
    accountHolderName: string;
  };
  dateOfJoining: string;
  bocwRegistration?: string;
  uanNumber?: string;
  esiNumber?: string;
}

export interface UpdateWorkerRequest extends Partial<CreateWorkerRequest> {
  status?: string;
  dateOfLeaving?: string;
}

export interface WorkerFilters {
  projectId?: string;
  contractorId?: string;
  status?: string;
  category?: string;
  search?: string;
  page?: number;
  perPage?: number;
}

export interface BulkImportResponse {
  totalRows: number;
  successful: number;
  failed: number;
  errors: Array<{
    row: number;
    message: string;
  }>;
}

export const workersApi = {
  /**
   * Get workers for a project
   */
  getWorkers: async (projectId: string, filters?: Omit<WorkerFilters, 'projectId'>): Promise<ApiResponse<PaginatedResponse<Worker>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Worker>>>(`/projects/${projectId}/workers`, {
      params: filters,
    });
    return response.data;
  },

  /**
   * Get all workers for company
   */
  getAllWorkers: async (filters?: WorkerFilters): Promise<ApiResponse<PaginatedResponse<Worker>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Worker>>>("/workers", {
      params: filters,
    });
    return response.data;
  },

  /**
   * Get worker by ID
   */
  getWorker: async (id: string): Promise<ApiResponse<Worker>> => {
    const response = await apiClient.get<ApiResponse<Worker>>(`/workers/${id}`);
    return response.data;
  },

  /**
   * Create a new worker
   */
  createWorker: async (data: CreateWorkerRequest): Promise<ApiResponse<Worker>> => {
    const response = await apiClient.post<ApiResponse<Worker>>("/workers", data);
    return response.data;
  },

  /**
   * Update a worker
   */
  updateWorker: async (id: string, data: UpdateWorkerRequest): Promise<ApiResponse<Worker>> => {
    const response = await apiClient.patch<ApiResponse<Worker>>(`/workers/${id}`, data);
    return response.data;
  },

  /**
   * Delete a worker (soft delete)
   */
  deleteWorker: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/workers/${id}`);
    return response.data;
  },

  /**
   * Bulk import workers from CSV
   */
  bulkImport: async (file: File, projectId: string): Promise<ApiResponse<BulkImportResponse>> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("project_id", projectId);

    const response = await apiClient.post<ApiResponse<BulkImportResponse>>("/workers/bulk-import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Get BOCW days count for worker
   */
  getBocwDays: async (id: string): Promise<ApiResponse<{ days: number; eligible: boolean }>> => {
    const response = await apiClient.get<ApiResponse<{ days: number; eligible: boolean }>>(`/workers/${id}/bocw-days`);
    return response.data;
  },

  /**
   * Get worker health check-ups
   */
  getHealthCheckups: async (id: string): Promise<ApiResponse<Array<{
    id: string;
    checkupDate: string;
    facilityName: string;
    doctorName: string;
    fitnessStatus: string;
    nextDueDate: string;
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      id: string;
      checkupDate: string;
      facilityName: string;
      doctorName: string;
      fitnessStatus: string;
      nextDueDate: string;
    }>>>(`/workers/${id}/health-checkups`);
    return response.data;
  },

  /**
   * Record health check-up
   */
  recordHealthCheckup: async (id: string, data: {
    checkupDate: string;
    facilityName: string;
    doctorName: string;
    fitnessStatus: string;
    nextDueDate: string;
  }): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(`/workers/${id}/health-checkup`, data);
    return response.data;
  },

  /**
   * Generate appointment letter
   */
  generateAppointmentLetter: async (id: string): Promise<ApiResponse<{ downloadUrl: string }>> => {
    const response = await apiClient.get<ApiResponse<{ downloadUrl: string }>>(`/workers/${id}/appointment-letter`);
    return response.data;
  },
};

export const wagesApi = {
  /**
   * Calculate wages for a project/month
   */
  calculateWages: async (projectId: string, monthYear: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>(
      `/wages/projects/${projectId}/calculate?month=${monthYear}`
    );
    return response.data;
  },

  /**
   * Get wage register for project
   */
  getWageRegister: async (projectId: string, monthYear: string): Promise<ApiResponse<PaginatedResponse<WageCalculation>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<WageCalculation>>>(
      `/wages/projects/${projectId}?month=${monthYear}`
    );
    return response.data;
  },

  /**
   * Generate Form XVI
   */
  generateFormXVI: async (projectId: string, monthYear: string): Promise<ApiResponse<{ taskId: string }>> => {
    const response = await apiClient.post<ApiResponse<{ taskId: string }>>("/wages/generate-form-xvi", {
      projectId,
      monthYear,
    });
    return response.data;
  },

  /**
   * Generate batch payslips
   */
  generatePayslips: async (wageIds: string[]): Promise<ApiResponse<{ taskId: string }>> => {
    const response = await apiClient.post<ApiResponse<{ taskId: string }>>("/wages/generate-payslips", {
      wageIds,
    });
    return response.data;
  },
};
