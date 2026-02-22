import { apiClient } from './client';
import type { PaymentRequisition, PaymentRequisitionCreateInput } from '@/types';

export interface RequisitionResponse {
  success: boolean;
  data: PaymentRequisition;
  message?: string;
}

export interface RequisitionsListResponse {
  success: boolean;
  data: PaymentRequisition[];
}

export interface ApprovalMatrixItem {
  id: string;
  role: string;
  thresholdAmount: number;
  order: number;
}

export interface ApprovalMatrixResponse {
  success: boolean;
  data: ApprovalMatrixItem[];
}

export interface ApprovalRequest {
  approverId: string;
  remarks?: string;
}

export interface RejectionRequest {
  remarks: string;
}

export const paymentsApi = {
  // Get all payment requisitions
  getAll: async (): Promise<PaymentRequisition[]> => {
    const response = await apiClient.get<RequisitionsListResponse>('/payments/requisitions');
    return response.data.data;
  },

  // Get requisition by ID
  getById: async (id: string): Promise<PaymentRequisition> => {
    const response = await apiClient.get<RequisitionResponse>(`/payments/requisitions/${id}`);
    return response.data.data;
  },

  // Create new requisition
  create: async (data: PaymentRequisitionCreateInput): Promise<PaymentRequisition> => {
    const response = await apiClient.post<RequisitionResponse>('/payments/requisitions', data);
    return response.data.data;
  },

  // Update requisition
  update: async (id: string, data: Partial<PaymentRequisitionCreateInput>): Promise<PaymentRequisition> => {
    const response = await apiClient.put<RequisitionResponse>(`/payments/requisitions/${id}`, data);
    return response.data.data;
  },

  // Submit requisition
  submit: async (id: string): Promise<PaymentRequisition> => {
    const response = await apiClient.patch<RequisitionResponse>(`/payments/requisitions/${id}/submit`);
    return response.data.data;
  },

  // Approve requisition
  approve: async (id: string, request: ApprovalRequest): Promise<PaymentRequisition> => {
    const response = await apiClient.patch<RequisitionResponse>(
      `/payments/requisitions/${id}/approve`,
      request
    );
    return response.data.data;
  },

  // Reject requisition
  reject: async (id: string, request: RejectionRequest): Promise<PaymentRequisition> => {
    const response = await apiClient.patch<RequisitionResponse>(
      `/payments/requisitions/${id}/reject`,
      request
    );
    return response.data.data;
  },

  // Mark as paid
  pay: async (id: string, paymentDetails: Record<string, unknown>): Promise<PaymentRequisition> => {
    const response = await apiClient.patch<RequisitionResponse>(
      `/payments/requisitions/${id}/pay`,
      paymentDetails
    );
    return response.data.data;
  },

  // Delete requisition
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/payments/requisitions/${id}`);
  },

  // Get approval matrix
  getApprovalMatrix: async (companyId: string): Promise<ApprovalMatrixItem[]> => {
    const response = await apiClient.get<ApprovalMatrixResponse>(`/payments/approval-matrix/${companyId}`);
    return response.data.data;
  },
};

export default paymentsApi;
