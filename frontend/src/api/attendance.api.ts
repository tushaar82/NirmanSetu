import { apiClient } from "./client";
import type { 
  AttendanceRecord, 
  AttendanceGridData,
  ApiResponse 
} from "@/types";

export interface AttendanceFilters {
  month: string; // YYYY-MM format
  siteId?: string;
}

export interface BulkAttendanceUpdate {
  records: Array<{
    workerId: string;
    date: string;
    status: string;
    hoursWorked?: number;
    overtimeHours?: number;
  }>;
}

export interface AttendanceSummary {
  totalWorkers: number;
  avgAttendance: number;
  totalPresent: number;
  totalAbsent: number;
  totalHalfDay: number;
  totalOvertime: number;
}

export const attendanceApi = {
  /**
   * Get attendance grid for a project/month
   */
  getAttendanceGrid: async (projectId: string, filters: AttendanceFilters): Promise<ApiResponse<AttendanceGridData[]>> => {
    const response = await apiClient.get<ApiResponse<AttendanceGridData[]>>(
      `/attendance/projects/${projectId}`,
      { params: filters }
    );
    return response.data;
  },

  /**
   * Get attendance records for a worker
   */
  getWorkerAttendance: async (
    workerId: string, 
    month: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const response = await apiClient.get<ApiResponse<AttendanceRecord[]>>(
      `/attendance/workers/${workerId}`,
      { params: { month } }
    );
    return response.data;
  },

  /**
   * Save bulk attendance updates
   */
  saveAttendanceBulk: async (data: BulkAttendanceUpdate): Promise<ApiResponse<void>> => {
    const response = await apiClient.put<ApiResponse<void>>("/attendance/bulk", data);
    return response.data;
  },

  /**
   * Update single attendance record
   */
  updateAttendance: async (
    workerId: string,
    date: string,
    data: {
      status: string;
      hoursWorked?: number;
      overtimeHours?: number;
      siteId?: string;
    }
  ): Promise<ApiResponse<AttendanceRecord>> => {
    const response = await apiClient.post<ApiResponse<AttendanceRecord>>(
      `/attendance/workers/${workerId}`,
      { ...data, date }
    );
    return response.data;
  },

  /**
   * Get attendance summary for project
   */
  getAttendanceSummary: async (
    projectId: string, 
    month: string
  ): Promise<ApiResponse<AttendanceSummary>> => {
    const response = await apiClient.get<ApiResponse<AttendanceSummary>>(
      `/attendance/projects/${projectId}/summary`,
      { params: { month } }
    );
    return response.data;
  },

  /**
   * Get working hours compliance report
   */
  getWorkingHoursCompliance: async (
    projectId: string,
    month: string
  ): Promise<ApiResponse<{
    compliantWorkers: number;
    overtimeWorkers: number;
    violations: Array<{
      workerId: string;
      workerName: string;
      totalHours: number;
      violationDays: number;
    }>;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      compliantWorkers: number;
      overtimeWorkers: number;
      violations: Array<{
        workerId: string;
        workerName: string;
        totalHours: number;
        violationDays: number;
      }>;
    }>>(`/projects/${projectId}/working-hours-compliance`, { params: { month } });
    return response.data;
  },
};
