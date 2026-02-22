import { apiClient } from './client';
import type { 
  ComplianceEvent, 
  ComplianceEventCreateInput, 
  ComplianceCalendarView, 
  ComplianceStats,
  ComplianceReminder 
} from '@/types/compliance';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const complianceApi = {
  // Get all compliance events
  getAll: async (filters?: {
    projectId?: string;
    contractorId?: string;
    status?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ComplianceEvent[]> => {
    const params = new URLSearchParams();
    if (filters?.projectId) params.append('projectId', filters.projectId);
    if (filters?.contractorId) params.append('contractorId', filters.contractorId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    
    const response = await apiClient.get<ApiResponse<ComplianceEvent[]>>(
      `/compliance/events?${params.toString()}`
    );
    return response.data.data;
  },

  // Get compliance event by ID
  getById: async (id: string): Promise<ComplianceEvent> => {
    const response = await apiClient.get<ApiResponse<ComplianceEvent>>(`/compliance/events/${id}`);
    return response.data.data;
  },

  // Create new compliance event
  create: async (data: ComplianceEventCreateInput): Promise<ComplianceEvent> => {
    const response = await apiClient.post<ApiResponse<ComplianceEvent>>('/compliance/events', data);
    return response.data.data;
  },

  // Update compliance event
  update: async (id: string, data: Partial<ComplianceEventCreateInput>): Promise<ComplianceEvent> => {
    const response = await apiClient.put<ApiResponse<ComplianceEvent>>(`/compliance/events/${id}`, data);
    return response.data.data;
  },

  // Mark event as completed
  complete: async (id: string, notes?: string): Promise<ComplianceEvent> => {
    const response = await apiClient.patch<ApiResponse<ComplianceEvent>>(
      `/compliance/events/${id}/complete`,
      { notes }
    );
    return response.data.data;
  },

  // Delete compliance event
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/compliance/events/${id}`);
  },

  // Get calendar view for a month
  getCalendarView: async (year: number, month: number, projectId?: string): Promise<ComplianceCalendarView[]> => {
    const params = new URLSearchParams();
    params.append('year', year.toString());
    params.append('month', month.toString());
    if (projectId) params.append('projectId', projectId);
    
    const response = await apiClient.get<ApiResponse<ComplianceCalendarView[]>>(
      `/compliance/calendar?${params.toString()}`
    );
    return response.data.data;
  },

  // Get compliance statistics
  getStats: async (projectId?: string): Promise<ComplianceStats> => {
    const params = projectId ? `?projectId=${projectId}` : '';
    const response = await apiClient.get<ApiResponse<ComplianceStats>>(`/compliance/stats${params}`);
    return response.data.data;
  },

  // Get upcoming reminders
  getUpcoming: async (days: number = 30): Promise<ComplianceEvent[]> => {
    const response = await apiClient.get<ApiResponse<ComplianceEvent[]>>(
      `/compliance/upcoming?days=${days}`
    );
    return response.data.data;
  },

  // Get overdue items
  getOverdue: async (): Promise<ComplianceEvent[]> => {
    const response = await apiClient.get<ApiResponse<ComplianceEvent[]>>('/compliance/overdue');
    return response.data.data;
  },

  // Create reminders from templates
  createFromTemplate: async (
    templateId: string, 
    projectId?: string, 
    contractorId?: string
  ): Promise<ComplianceEvent> => {
    const response = await apiClient.post<ApiResponse<ComplianceEvent>>(
      '/compliance/events/from-template',
      { templateId, projectId, contractorId }
    );
    return response.data.data;
  },

  // Snooze reminder
  snoozeReminder: async (eventId: string, snoozeUntil: string): Promise<void> => {
    await apiClient.patch(`/compliance/events/${eventId}/snooze`, { snoozeUntil });
  },

  // Acknowledge reminder
  acknowledgeReminder: async (eventId: string): Promise<void> => {
    await apiClient.patch(`/compliance/events/${eventId}/acknowledge`);
  },

  // Get reminders for user
  getReminders: async (): Promise<ComplianceReminder[]> => {
    const response = await apiClient.get<ApiResponse<ComplianceReminder[]>>('/compliance/reminders');
    return response.data.data;
  },

  // Bulk create events from templates
  bulkCreateFromTemplates: async (projectId: string): Promise<ComplianceEvent[]> => {
    const response = await apiClient.post<ApiResponse<ComplianceEvent[]>>(
      '/compliance/events/bulk-create',
      { projectId }
    );
    return response.data.data;
  },
};
