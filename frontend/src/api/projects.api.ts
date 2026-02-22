import { apiClient } from "./client";
import type { 
  Project, 
  ApiResponse, 
  PaginatedResponse,
  DashboardStats,
  UpcomingDeadline,
  RecentActivity 
} from "@/types";

export interface CreateProjectRequest {
  reraProjectId: string;
  name: string;
  location: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    latitude?: number;
    longitude?: number;
  };
  projectType: string;
  startDate: string;
  expectedCompletion: string;
  totalUnits: number;
  totalAreaSqft: number;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {
  status?: string;
  actualCompletion?: string;
}

export interface ProjectFilters {
  status?: string;
  projectType?: string;
  search?: string;
  page?: number;
  perPage?: number;
}

export const projectsApi = {
  /**
   * Get all projects for the current company
   */
  getProjects: async (filters?: ProjectFilters): Promise<ApiResponse<PaginatedResponse<Project>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Project>>>("/projects", {
      params: filters,
    });
    return response.data;
  },

  /**
   * Get project by ID
   */
  getProject: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await apiClient.get<ApiResponse<Project>>(`/projects/${id}`);
    return response.data;
  },

  /**
   * Create a new project
   */
  createProject: async (data: CreateProjectRequest): Promise<ApiResponse<Project>> => {
    const response = await apiClient.post<ApiResponse<Project>>("/projects", data);
    return response.data;
  },

  /**
   * Update a project
   */
  updateProject: async (id: string, data: UpdateProjectRequest): Promise<ApiResponse<Project>> => {
    const response = await apiClient.patch<ApiResponse<Project>>(`/projects/${id}`, data);
    return response.data;
  },

  /**
   * Delete a project (soft delete)
   */
  deleteProject: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/projects/${id}`);
    return response.data;
  },

  /**
   * Get project compliance summary
   */
  getComplianceSummary: async (id: string): Promise<ApiResponse<{
    overallScore: number;
    reraScore: number;
    labourScore: number;
    financialScore: number;
    ehsScore: number;
    status: string;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      overallScore: number;
      reraScore: number;
      labourScore: number;
      financialScore: number;
      ehsScore: number;
      status: string;
    }>>(`/projects/${id}/compliance-summary`);
    return response.data;
  },

  /**
   * Get dashboard statistics
   */
  getDashboardStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response = await apiClient.get<ApiResponse<DashboardStats>>("/dashboard/stats");
    return response.data;
  },

  /**
   * Get upcoming deadlines
   */
  getUpcomingDeadlines: async (days?: number): Promise<ApiResponse<UpcomingDeadline[]>> => {
    const response = await apiClient.get<ApiResponse<UpcomingDeadline[]>>("/dashboard/deadlines", {
      params: { days },
    });
    return response.data;
  },

  /**
   * Get recent activity feed
   */
  getRecentActivity: async (limit?: number): Promise<ApiResponse<RecentActivity[]>> => {
    const response = await apiClient.get<ApiResponse<RecentActivity[]>>("/dashboard/activity", {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get project health data for charts
   */
  getProjectHealthData: async (): Promise<ApiResponse<{
    labels: string[];
    compliant: number[];
    atRisk: number[];
    overdue: number[];
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      labels: string[];
      compliant: number[];
      atRisk: number[];
      overdue: number[];
    }>>("/dashboard/project-health");
    return response.data;
  },
};
