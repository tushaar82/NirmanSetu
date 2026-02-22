import { apiClient } from './client';
import type { 
  ProjectBudget, 
  ProjectCostSummary, 
  CostTransaction, 
  VarianceAlert,
  BudgetRevision,
  CostTrend,
  BudgetCreateInput,
  CostTransactionInput,
  BudgetRevisionInput,
  CostTransactionFilters,
} from '@/types/costControl';

const BASE_URL = '/cost-control';

export const costControlApi = {
  // Project Budget
  getBudget: async (projectId: string): Promise<ProjectBudget> => {
    const response = await apiClient.get(`${BASE_URL}/projects/${projectId}/budget`);
    return response.data as ProjectBudget;
  },

  createBudget: async (data: BudgetCreateInput): Promise<ProjectBudget> => {
    const response = await apiClient.post(`${BASE_URL}/budgets`, data);
    return response.data as ProjectBudget;
  },

  updateBudget: async (budgetId: string, data: Partial<BudgetCreateInput>): Promise<ProjectBudget> => {
    const response = await apiClient.put(`${BASE_URL}/budgets/${budgetId}`, data);
    return response.data as ProjectBudget;
  },

  reviseBudget: async (data: BudgetRevisionInput): Promise<BudgetRevision> => {
    const response = await apiClient.post(`${BASE_URL}/budgets/revise`, data);
    return response.data as BudgetRevision;
  },

  getBudgetRevisions: async (projectId: string): Promise<BudgetRevision[]> => {
    const response = await apiClient.get(`${BASE_URL}/projects/${projectId}/revisions`);
    return response.data as BudgetRevision[];
  },

  // Project Cost Summary
  getProjectSummary: async (projectId: string): Promise<ProjectCostSummary> => {
    const response = await apiClient.get(`${BASE_URL}/projects/${projectId}/summary`);
    return response.data as ProjectCostSummary;
  },

  getAllProjectSummaries: async (): Promise<ProjectCostSummary[]> => {
    const response = await apiClient.get(`${BASE_URL}/projects/summaries`);
    return response.data as ProjectCostSummary[];
  },

  // Cost Transactions
  getTransactions: async (filters?: CostTransactionFilters): Promise<CostTransaction[]> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }
    const response = await apiClient.get(`${BASE_URL}/transactions?${params.toString()}`);
    return response.data as CostTransaction[];
  },

  createTransaction: async (data: CostTransactionInput): Promise<CostTransaction> => {
    const response = await apiClient.post(`${BASE_URL}/transactions`, data);
    return response.data as CostTransaction;
  },

  updateTransaction: async (transactionId: string, data: Partial<CostTransactionInput>): Promise<CostTransaction> => {
    const response = await apiClient.put(`${BASE_URL}/transactions/${transactionId}`, data);
    return response.data as CostTransaction;
  },

  deleteTransaction: async (transactionId: string): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/transactions/${transactionId}`);
  },

  // Variance Alerts
  getAlerts: async (params?: { 
    projectId?: string; 
    severity?: 'critical' | 'warning' | 'info';
    unreadOnly?: boolean;
  }): Promise<VarianceAlert[]> => {
    const queryParams = new URLSearchParams();
    if (params?.projectId) queryParams.append('projectId', params.projectId);
    if (params?.severity) queryParams.append('severity', params.severity);
    if (params?.unreadOnly) queryParams.append('unreadOnly', 'true');
    
    const response = await apiClient.get(`${BASE_URL}/alerts?${queryParams.toString()}`);
    return response.data as VarianceAlert[];
  },

  acknowledgeAlert: async (alertId: string): Promise<VarianceAlert> => {
    const response = await apiClient.post(`${BASE_URL}/alerts/${alertId}/acknowledge`);
    return response.data as VarianceAlert;
  },

  dismissAlert: async (alertId: string): Promise<void> => {
    await apiClient.post(`${BASE_URL}/alerts/${alertId}/dismiss`);
  },

  getAlertStats: async (): Promise<{
    total: number;
    critical: number;
    warning: number;
    info: number;
    unread: number;
  }> => {
    const response = await apiClient.get(`${BASE_URL}/alerts/stats`);
    return response.data as { total: number; critical: number; warning: number; info: number; unread: number; };
  },

  // Cost Trends
  getCostTrends: async (projectId: string, params?: {
    period?: 'weekly' | 'monthly' | 'quarterly';
    startDate?: string;
    endDate?: string;
  }): Promise<CostTrend[]> => {
    const queryParams = new URLSearchParams();
    if (params?.period) queryParams.append('period', params.period);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    
    const response = await apiClient.get(
      `${BASE_URL}/projects/${projectId}/trends?${queryParams.toString()}`
    );
    return response.data as CostTrend[];
  },

  // Dashboard Data
  getDashboardData: async (): Promise<{
    summaries: ProjectCostSummary[];
    alerts: VarianceAlert[];
    totalBudget: number;
    totalActual: number;
    totalProjects: number;
    projectsOverBudget: number;
  }> => {
    const response = await apiClient.get(`${BASE_URL}/dashboard`);
    return response.data as {
      summaries: ProjectCostSummary[];
      alerts: VarianceAlert[];
      totalBudget: number;
      totalActual: number;
      totalProjects: number;
      projectsOverBudget: number;
    };
  },

  // Export
  exportBudget: async (projectId: string, format: 'pdf' | 'excel'): Promise<Blob> => {
    const response = await apiClient.get(
      `${BASE_URL}/projects/${projectId}/budget/export?format=${format}`,
      { responseType: 'blob' }
    );
    return response.data as Blob;
  },

  exportTransactions: async (filters: CostTransactionFilters, format: 'pdf' | 'excel'): Promise<Blob> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    params.append('format', format);
    
    const response = await apiClient.get(
      `${BASE_URL}/transactions/export?${params.toString()}`,
      { responseType: 'blob' }
    );
    return response.data as Blob;
  },
};
