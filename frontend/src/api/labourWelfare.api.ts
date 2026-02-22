import type { 
  PFCompliance, 
  ESICompliance, 
  WageCompliance,
  ContractLabourLicense,
  MaternityBenefitCompliance,
  BonusCompliance,
  GratuityCompliance,
  LabourWelfareSummary,
  LabourWelfareAlert,
  LabourWelfareForm,
  CreatePFComplianceDTO,
  CreateESIComplianceDTO,
  CreateWageComplianceDTO,
  CreateMaternityBenefitDTO,
  PFComplianceStatus,
  ESIComplianceStatus
} from '@/types/labourWelfare';
import { apiClient } from './client';
import type { ApiResponse } from '@/types';

// PF Compliance API
export const pfComplianceApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<PFCompliance[]>>(`/labour/pf${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<PFCompliance>>(`/labour/pf/${id}`),
  
  getByMonth: (projectId: string, month: string) => 
    apiClient.get<ApiResponse<PFCompliance>>(`/labour/pf/month?projectId=${projectId}&month=${month}`),
  
  create: (data: CreatePFComplianceDTO) => 
    apiClient.post<ApiResponse<PFCompliance>>('/labour/pf', data),
  
  update: (id: string, data: Partial<PFCompliance>) => 
    apiClient.patch<ApiResponse<PFCompliance>>(`/labour/pf/${id}`, data),
  
  delete: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/labour/pf/${id}`),
  
  updateStatus: (id: string, status: PFComplianceStatus) => 
    apiClient.patch<ApiResponse<PFCompliance>>(`/labour/pf/${id}/status`, { status }),
  
  getPending: (projectId?: string) => 
    apiClient.get<ApiResponse<PFCompliance[]>>(`/labour/pf/pending${projectId ? `?projectId=${projectId}` : ''}`),
  
  getOverdue: (projectId?: string) => 
    apiClient.get<ApiResponse<PFCompliance[]>>(`/labour/pf/overdue${projectId ? `?projectId=${projectId}` : ''}`),
};

// ESI Compliance API
export const esiComplianceApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<ESICompliance[]>>(`/labour/esi${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<ESICompliance>>(`/labour/esi/${id}`),
  
  getByMonth: (projectId: string, month: string) => 
    apiClient.get<ApiResponse<ESICompliance>>(`/labour/esi/month?projectId=${projectId}&month=${month}`),
  
  create: (data: CreateESIComplianceDTO) => 
    apiClient.post<ApiResponse<ESICompliance>>('/labour/esi', data),
  
  update: (id: string, data: Partial<ESICompliance>) => 
    apiClient.patch<ApiResponse<ESICompliance>>(`/labour/esi/${id}`, data),
  
  delete: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/labour/esi/${id}`),
  
  updateStatus: (id: string, status: ESIComplianceStatus) => 
    apiClient.patch<ApiResponse<ESICompliance>>(`/labour/esi/${id}/status`, { status }),
  
  getPending: (projectId?: string) => 
    apiClient.get<ApiResponse<ESICompliance[]>>(`/labour/esi/pending${projectId ? `?projectId=${projectId}` : ''}`),
  
  getOverdue: (projectId?: string) => 
    apiClient.get<ApiResponse<ESICompliance[]>>(`/labour/esi/overdue${projectId ? `?projectId=${projectId}` : ''}`),
};

// Wage Compliance API
export const wageComplianceApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<WageCompliance[]>>(`/labour/wages${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<WageCompliance>>(`/labour/wages/${id}`),
  
  create: (data: CreateWageComplianceDTO) => 
    apiClient.post<ApiResponse<WageCompliance>>('/labour/wages', data),
  
  update: (id: string, data: Partial<WageCompliance>) => 
    apiClient.patch<ApiResponse<WageCompliance>>(`/labour/wages/${id}`, data),
  
  delete: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/labour/wages/${id}`),
  
  getNonCompliant: (projectId?: string) => 
    apiClient.get<ApiResponse<WageCompliance[]>>(`/labour/wages/non-compliant${projectId ? `?projectId=${projectId}` : ''}`),
  
  updateMinimumWage: (id: string, newMinimumWage: number, notificationNumber: string) => 
    apiClient.patch<ApiResponse<WageCompliance>>(`/labour/wages/${id}/minimum-wage`, { newMinimumWage, notificationNumber }),
};

// Contract Labour License API
export const contractLabourLicenseApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<ContractLabourLicense[]>>(`/labour/licenses${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<ContractLabourLicense>>(`/labour/licenses/${id}`),
  
  getByContractor: (contractorId: string) => 
    apiClient.get<ApiResponse<ContractLabourLicense[]>>(`/labour/licenses/contractor/${contractorId}`),
  
  create: (data: Partial<ContractLabourLicense>) => 
    apiClient.post<ApiResponse<ContractLabourLicense>>('/labour/licenses', data),
  
  update: (id: string, data: Partial<ContractLabourLicense>) => 
    apiClient.patch<ApiResponse<ContractLabourLicense>>(`/labour/licenses/${id}`, data),
  
  delete: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/labour/licenses/${id}`),
  
  getExpiringSoon: (projectId?: string, days?: number) => 
    apiClient.get<ApiResponse<ContractLabourLicense[]>>(`/labour/licenses/expiring-soon?${projectId ? `projectId=${projectId}&` : ''}${days ? `days=${days}` : ''}`),
  
  renew: (id: string, renewalData: { applicationDate: string; receiptNumber: string }) => 
    apiClient.post<ApiResponse<ContractLabourLicense>>(`/labour/licenses/${id}/renew`, renewalData),
};

// Maternity Benefit API
export const maternityBenefitApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<MaternityBenefitCompliance[]>>(`/labour/maternity${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<MaternityBenefitCompliance>>(`/labour/maternity/${id}`),
  
  getActive: (projectId?: string) => 
    apiClient.get<ApiResponse<MaternityBenefitCompliance[]>>(`/labour/maternity/active${projectId ? `?projectId=${projectId}` : ''}`),
  
  create: (data: CreateMaternityBenefitDTO) => 
    apiClient.post<ApiResponse<MaternityBenefitCompliance>>('/labour/maternity', data),
  
  update: (id: string, data: Partial<MaternityBenefitCompliance>) => 
    apiClient.patch<ApiResponse<MaternityBenefitCompliance>>(`/labour/maternity/${id}`, data),
  
  delete: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/labour/maternity/${id}`),
  
  updatePaymentStatus: (id: string, status: 'paid' | 'pending' | 'partial', paymentDate?: string) => 
    apiClient.patch<ApiResponse<MaternityBenefitCompliance>>(`/labour/maternity/${id}/payment`, { status, paymentDate }),
};

// Bonus Compliance API
export const bonusComplianceApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<BonusCompliance[]>>(`/labour/bonus${projectId ? `?projectId=${projectId}` : ''}`),
  
  getByFinancialYear: (projectId: string, financialYear: string) => 
    apiClient.get<ApiResponse<BonusCompliance>>(`/labour/bonus/fy?projectId=${projectId}&financialYear=${financialYear}`),
  
  create: (data: Partial<BonusCompliance>) => 
    apiClient.post<ApiResponse<BonusCompliance>>('/labour/bonus', data),
  
  update: (id: string, data: Partial<BonusCompliance>) => 
    apiClient.patch<ApiResponse<BonusCompliance>>(`/labour/bonus/${id}`, data),
  
  markAsPaid: (id: string, paymentDate: string) => 
    apiClient.patch<ApiResponse<BonusCompliance>>(`/labour/bonus/${id}/paid`, { paymentDate }),
};

// Gratuity Compliance API
export const gratuityComplianceApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<GratuityCompliance[]>>(`/labour/gratuity${projectId ? `?projectId=${projectId}` : ''}`),
  
  getByFinancialYear: (projectId: string, financialYear: string) => 
    apiClient.get<ApiResponse<GratuityCompliance>>(`/labour/gratuity/fy?projectId=${projectId}&financialYear=${financialYear}`),
  
  create: (data: Partial<GratuityCompliance>) => 
    apiClient.post<ApiResponse<GratuityCompliance>>('/labour/gratuity', data),
  
  update: (id: string, data: Partial<GratuityCompliance>) => 
    apiClient.patch<ApiResponse<GratuityCompliance>>(`/labour/gratuity/${id}`, data),
};

// Summary & Alerts API
export const labourWelfareSummaryApi = {
  getSummary: (projectId: string, month?: string) => 
    apiClient.get<ApiResponse<LabourWelfareSummary>>(`/labour/summary?projectId=${projectId}${month ? `&month=${month}` : ''}`),
  
  getMultiProjectSummary: (projectIds: string[], month?: string) => 
    apiClient.post<ApiResponse<LabourWelfareSummary[]>>('/labour/summary/multi', { projectIds, month }),
  
  getDashboard: () => 
    apiClient.get<ApiResponse<{
      totalPFContributions: number;
      totalESIContributions: number;
      totalWorkers: number;
      complianceRate: number;
      pendingFilings: number;
      expiringLicenses: number;
      wageViolations: number;
      alerts: LabourWelfareAlert[];
    }>>('/labour/dashboard'),
};

export const labourWelfareAlertApi = {
  getAll: (projectId?: string) => 
    apiClient.get<ApiResponse<LabourWelfareAlert[]>>(`/labour/alerts${projectId ? `?projectId=${projectId}` : ''}`),
  
  getById: (id: string) => 
    apiClient.get<ApiResponse<LabourWelfareAlert>>(`/labour/alerts/${id}`),
  
  markAsRead: (id: string) => 
    apiClient.patch<ApiResponse<LabourWelfareAlert>>(`/labour/alerts/${id}/read`, {}),
  
  markAllAsRead: () => 
    apiClient.patch<ApiResponse<void>>('/labour/alerts/read-all', {}),
  
  getCritical: (projectId?: string) => 
    apiClient.get<ApiResponse<LabourWelfareAlert[]>>(`/labour/alerts/critical${projectId ? `?projectId=${projectId}` : ''}`),
};

// Forms API
export const labourWelfareFormApi = {
  getAll: () => 
    apiClient.get<ApiResponse<LabourWelfareForm[]>>('/labour/forms'),
  
  getByType: (formType: string) => 
    apiClient.get<ApiResponse<LabourWelfareForm>>(`/labour/forms/type/${formType}`),
  
  getByFrequency: (frequency: string) => 
    apiClient.get<ApiResponse<LabourWelfareForm[]>>(`/labour/forms/frequency/${frequency}`),
  
  downloadTemplate: (formId: string) => 
    apiClient.get<Blob>(`/labour/forms/${formId}/download`, { responseType: 'blob' }),
};

// Combined export
export const labourWelfareApi = {
  pf: pfComplianceApi,
  esi: esiComplianceApi,
  wages: wageComplianceApi,
  licenses: contractLabourLicenseApi,
  maternity: maternityBenefitApi,
  bonus: bonusComplianceApi,
  gratuity: gratuityComplianceApi,
  summary: labourWelfareSummaryApi,
  alerts: labourWelfareAlertApi,
  forms: labourWelfareFormApi,
};
