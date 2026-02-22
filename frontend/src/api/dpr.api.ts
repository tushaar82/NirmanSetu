import { apiClient } from './client';
import type { DPR, DPRCreateInput, ApiResponse } from '@/types';

export const dprApi = {
  getByProject: async (projectId: string): Promise<DPR[]> => {
    const response = await apiClient.get<ApiResponse<DPR[]>>(`/dpr/project/${projectId}`);
    return response.data.data;
  },

  getByProjectAndMonth: async (projectId: string, monthYear: string): Promise<DPR[]> => {
    const response = await apiClient.get<ApiResponse<DPR[]>>(
      `/dpr/project/${projectId}/month/${monthYear}`
    );
    return response.data.data;
  },

  getById: async (id: string): Promise<DPR> => {
    const response = await apiClient.get<ApiResponse<DPR>>(`/dpr/${id}`);
    return response.data.data;
  },

  create: async (data: DPRCreateInput): Promise<DPR> => {
    const response = await apiClient.post<ApiResponse<DPR>>('/dpr', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<DPRCreateInput>): Promise<DPR> => {
    const response = await apiClient.put<ApiResponse<DPR>>(`/dpr/${id}`, data);
    return response.data.data;
  },

  submit: async (id: string): Promise<DPR> => {
    const response = await apiClient.patch<ApiResponse<DPR>>(`/dpr/${id}/submit`);
    return response.data.data;
  },

  approve: async (id: string, approverId: string): Promise<DPR> => {
    const response = await apiClient.patch<ApiResponse<DPR>>(`/dpr/${id}/approve`, {
      approverId,
    });
    return response.data.data;
  },

  reject: async (id: string, reason: string): Promise<DPR> => {
    const response = await apiClient.patch<ApiResponse<DPR>>(`/dpr/${id}/reject`, {
      reason,
    });
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/dpr/${id}`);
  },

  getStatistics: async (projectId: string): Promise<{
    totalReports: number;
    approvedReports: number;
    pendingReports: number;
    totalPhotos: number;
    averageWorkItems: number;
    totalManpower: number;
  }> => {
    const response = await apiClient.get<ApiResponse<{
      totalReports: number;
      approvedReports: number;
      pendingReports: number;
      totalPhotos: number;
      averageWorkItems: number;
      totalManpower: number;
    }>>(`/dpr/project/${projectId}/statistics`);
    return response.data.data;
  },

  exportToPDF: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/dpr/${id}/export/pdf`, {
      responseType: 'blob',
    });
    return response.data as Blob;
  },
};
