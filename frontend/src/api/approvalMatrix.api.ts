import { apiClient } from './client';
import type {
  ApprovalRule,
  ApprovalWorkflow,
  ApprovalInstance,
  ApprovalHistory,
  ApprovalMatrixSummary,
  CreateWorkflowInput,
  CreateRuleInput,
  ApprovalActionInput,
  WorkflowType,
} from '@/types/approvalMatrix';

const BASE_URL = '/approval-matrix';

export const approvalMatrixApi = {
  // Workflow Management
  getWorkflows: async (): Promise<ApprovalWorkflow[]> => {
    const response = await apiClient.get(`${BASE_URL}/workflows`);
    return response.data;
  },

  getWorkflow: async (id: string): Promise<ApprovalWorkflow> => {
    const response = await apiClient.get(`${BASE_URL}/workflows/${id}`);
    return response.data;
  },

  createWorkflow: async (data: CreateWorkflowInput): Promise<ApprovalWorkflow> => {
    const response = await apiClient.post(`${BASE_URL}/workflows`, data);
    return response.data;
  },

  updateWorkflow: async (id: string, data: Partial<ApprovalWorkflow>): Promise<ApprovalWorkflow> => {
    const response = await apiClient.put(`${BASE_URL}/workflows/${id}`, data);
    return response.data;
  },

  deleteWorkflow: async (id: string): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/workflows/${id}`);
  },

  toggleWorkflowStatus: async (id: string): Promise<ApprovalWorkflow> => {
    const response = await apiClient.patch(`${BASE_URL}/workflows/${id}/toggle`);
    return response.data;
  },

  // Approval Rules
  getRules: async (workflowType?: WorkflowType): Promise<ApprovalRule[]> => {
    const params = workflowType ? { workflowType } : {};
    const response = await apiClient.get(`${BASE_URL}/rules`, { params });
    return response.data;
  },

  createRule: async (data: CreateRuleInput): Promise<ApprovalRule> => {
    const response = await apiClient.post(`${BASE_URL}/rules`, data);
    return response.data;
  },

  updateRule: async (id: string, data: Partial<ApprovalRule>): Promise<ApprovalRule> => {
    const response = await apiClient.put(`${BASE_URL}/rules/${id}`, data);
    return response.data;
  },

  deleteRule: async (id: string): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/rules/${id}`);
  },

  // Approval Instances
  getPendingApprovals: async (userId?: string): Promise<ApprovalInstance[]> => {
    const params = userId ? { userId } : {};
    const response = await apiClient.get(`${BASE_URL}/approvals/pending`, { params });
    return response.data;
  },

  getApprovalHistory: async (filters?: {
    userId?: string;
    documentType?: WorkflowType;
    startDate?: string;
    endDate?: string;
  }): Promise<ApprovalHistory[]> => {
    const response = await apiClient.get(`${BASE_URL}/approvals/history`, { params: filters });
    return response.data;
  },

  submitForApproval: async (data: {
    workflowId: string;
    documentType: WorkflowType;
    documentId: string;
    totalAmount: number;
    projectId: string;
    department: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
  }): Promise<ApprovalInstance> => {
    const response = await apiClient.post(`${BASE_URL}/approvals/submit`, data);
    return response.data;
  },

  processApproval: async (
    approvalId: string,
    data: ApprovalActionInput
  ): Promise<ApprovalInstance> => {
    const response = await apiClient.post(`${BASE_URL}/approvals/${approvalId}/process`, data);
    return response.data;
  },

  getApprovalInstance: async (id: string): Promise<ApprovalInstance> => {
    const response = await apiClient.get(`${BASE_URL}/approvals/${id}`);
    return response.data;
  },

  // Summary & Analytics
  getSummary: async (): Promise<ApprovalMatrixSummary> => {
    const response = await apiClient.get(`${BASE_URL}/summary`);
    return response.data;
  },

  // Validate approval requirements
  validateApprovalRequirements: async (data: {
    workflowType: WorkflowType;
    amount: number;
    projectId: string;
  }): Promise<{
    requiresApproval: boolean;
    requiredLevels: number;
    applicableWorkflowId?: string;
    estimatedTime: number; // in hours
  }> => {
    const response = await apiClient.post(`${BASE_URL}/validate`, data);
    return response.data;
  },
};
