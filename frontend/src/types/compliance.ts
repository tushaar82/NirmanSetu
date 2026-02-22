// Compliance Calendar and Reminder Types

export type ComplianceType = 
  | 'rera_qpr' 
  | 'rera_annual' 
  | 'gst_return' 
  | 'gst_annual' 
  | 'tds_return' 
  | 'tds_annual' 
  | 'license_renewal' 
  | 'insurance_renewal' 
  | 'pf_return' 
  | 'esi_return' 
  | 'pt_return' 
  | 'building_plan' 
  | 'fire_noc' 
  | 'environmental';

export type ComplianceStatus = 'pending' | 'in_progress' | 'completed' | 'overdue' | 'waived';
export type ReminderStatus = 'scheduled' | 'sent' | 'acknowledged' | 'snoozed';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface ComplianceEvent {
  id: string;
  companyId: string;
  projectId?: string;
  contractorId?: string;
  type: ComplianceType;
  title: string;
  description: string;
  dueDate: string;
  status: ComplianceStatus;
  priority: PriorityLevel;
  assignedTo?: string;
  assignedToName?: string;
  relatedDocumentId?: string;
  relatedDocumentType?: string;
  reminderDays: number[]; // Days before due date to send reminders [30, 15, 7, 1]
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  completedBy?: string;
  completionNotes?: string;
}

export interface ComplianceEventCreateInput {
  projectId?: string;
  contractorId?: string;
  type: ComplianceType;
  title: string;
  description: string;
  dueDate: string;
  priority?: PriorityLevel;
  assignedTo?: string;
  reminderDays?: number[];
  notes?: string;
}

export interface ComplianceReminder {
  id: string;
  eventId: string;
  companyId: string;
  userId: string;
  scheduledFor: string;
  status: ReminderStatus;
  channel: 'email' | 'sms' | 'push' | 'in_app';
  message: string;
  sentAt?: string;
  acknowledgedAt?: string;
  snoozedUntil?: string;
  createdAt: string;
}

export interface ComplianceCalendarView {
  date: string;
  events: ComplianceEvent[];
  summary: {
    total: number;
    overdue: number;
    critical: number;
    high: number;
  };
}

export interface ComplianceStats {
  totalEvents: number;
  completed: number;
  pending: number;
  overdue: number;
  upcoming7Days: number;
  upcoming30Days: number;
  byType: Record<ComplianceType, number>;
  byPriority: Record<PriorityLevel, number>;
}

export interface ComplianceTemplate {
  id: string;
  type: ComplianceType;
  name: string;
  description: string;
  defaultReminderDays: number[];
  defaultPriority: PriorityLevel;
  applicableRoles: string[];
  requiresDocument: boolean;
  documentTypes?: string[];
  autoCreateOn?: {
    projectStart?: boolean;
    registrationDate?: boolean;
    intervalMonths?: number;
  };
}

// Pre-defined compliance templates for Indian construction industry
export const COMPLIANCE_TEMPLATES: ComplianceTemplate[] = [
  {
    id: 'template_rera_qpr',
    type: 'rera_qpr',
    name: 'RERA Quarterly Progress Report',
    description: 'Quarterly progress report filing with RERA authority',
    defaultReminderDays: [30, 15, 7, 3, 1],
    defaultPriority: 'critical',
    applicableRoles: ['compliance_officer', 'project_manager', 'site_supervisor'],
    requiresDocument: true,
    documentTypes: ['qpr_report', 'construction_photos', 'financial_statement'],
    autoCreateOn: { intervalMonths: 3 },
  },
  {
    id: 'template_gst_gstr3b',
    type: 'gst_return',
    name: 'GST GSTR-3B Filing',
    description: 'Monthly GST return filing',
    defaultReminderDays: [10, 5, 2, 1],
    defaultPriority: 'critical',
    applicableRoles: ['accountant', 'finance_manager'],
    requiresDocument: true,
    documentTypes: ['gst_return', 'invoice_summary'],
    autoCreateOn: { intervalMonths: 1 },
  },
  {
    id: 'template_gst_gstr1',
    type: 'gst_return',
    name: 'GST GSTR-1 Filing',
    description: 'Monthly/Quarterly outward supplies return',
    defaultReminderDays: [10, 5, 2, 1],
    defaultPriority: 'critical',
    applicableRoles: ['accountant', 'finance_manager'],
    requiresDocument: true,
    documentTypes: ['gst_return', 'sales_invoice'],
    autoCreateOn: { intervalMonths: 1 },
  },
  {
    id: 'template_tds_26q',
    type: 'tds_return',
    name: 'TDS Form 26Q Filing',
    description: 'Quarterly TDS return for contractor payments',
    defaultReminderDays: [15, 7, 3, 1],
    defaultPriority: 'high',
    applicableRoles: ['accountant', 'finance_manager'],
    requiresDocument: true,
    documentTypes: ['tds_return', 'payment_summary'],
    autoCreateOn: { intervalMonths: 3 },
  },
  {
    id: 'template_pf_return',
    type: 'pf_return',
    name: 'PF Monthly Return',
    description: 'EPF monthly contribution filing',
    defaultReminderDays: [10, 5, 2],
    defaultPriority: 'critical',
    applicableRoles: ['hr_manager', 'accountant'],
    requiresDocument: true,
    documentTypes: ['pf_challan', 'ecr'],
    autoCreateOn: { intervalMonths: 1 },
  },
  {
    id: 'template_esi_return',
    type: 'esi_return',
    name: 'ESI Monthly Return',
    description: 'ESI monthly contribution filing',
    defaultReminderDays: [10, 5, 2],
    defaultPriority: 'critical',
    applicableRoles: ['hr_manager', 'accountant'],
    requiresDocument: true,
    documentTypes: ['esi_challan', 'contribution_report'],
    autoCreateOn: { intervalMonths: 1 },
  },
  {
    id: 'template_contractor_license',
    type: 'license_renewal',
    name: 'Contractor License Renewal',
    description: 'Annual contractor license renewal',
    defaultReminderDays: [60, 30, 15, 7, 1],
    defaultPriority: 'high',
    applicableRoles: ['compliance_officer', 'project_manager'],
    requiresDocument: true,
    documentTypes: ['license_copy', 'renewal_application'],
    autoCreateOn: { registrationDate: true },
  },
  {
    id: 'template_insurance_renewal',
    type: 'insurance_renewal',
    name: 'Insurance Policy Renewal',
    description: 'Project/contractor insurance renewal',
    defaultReminderDays: [45, 30, 15, 7, 1],
    defaultPriority: 'high',
    applicableRoles: ['finance_manager', 'project_manager'],
    requiresDocument: true,
    documentTypes: ['insurance_policy', 'payment_receipt'],
    autoCreateOn: { registrationDate: true },
  },
  {
    id: 'template_fire_noc',
    type: 'fire_noc',
    name: 'Fire NOC Renewal',
    description: 'Fire safety certificate renewal',
    defaultReminderDays: [90, 60, 30, 15, 7],
    defaultPriority: 'critical',
    applicableRoles: ['compliance_officer', 'site_supervisor'],
    requiresDocument: true,
    documentTypes: ['fire_noc', 'inspection_report'],
    autoCreateOn: { registrationDate: true },
  },
  {
    id: 'template_building_plan',
    type: 'building_plan',
    name: 'Building Plan Approval Renewal',
    description: 'Building plan approval/extension',
    defaultReminderDays: [120, 90, 60, 30, 15],
    defaultPriority: 'critical',
    applicableRoles: ['compliance_officer', 'project_manager'],
    requiresDocument: true,
    documentTypes: ['building_plan', 'approval_letter'],
    autoCreateOn: { registrationDate: true },
  },
];

// Helper functions
export function getComplianceTypeLabel(type: ComplianceType): string {
  const labels: Record<ComplianceType, string> = {
    rera_qpr: 'RERA QPR Filing',
    rera_annual: 'RERA Annual Report',
    gst_return: 'GST Return',
    gst_annual: 'GST Annual Return',
    tds_return: 'TDS Return',
    tds_annual: 'TDS Annual Return',
    license_renewal: 'License Renewal',
    insurance_renewal: 'Insurance Renewal',
    pf_return: 'PF Return',
    esi_return: 'ESI Return',
    pt_return: 'Professional Tax Return',
    building_plan: 'Building Plan Approval',
    fire_noc: 'Fire NOC',
    environmental: 'Environmental Clearance',
  };
  return labels[type] || type;
}

export function getPriorityColor(priority: PriorityLevel): string {
  const colors: Record<PriorityLevel, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };
  return colors[priority];
}

export function getStatusColor(status: ComplianceStatus): string {
  const colors: Record<ComplianceStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    waived: 'bg-gray-100 text-gray-800',
  };
  return colors[status];
}

export function calculateDaysUntilDue(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = due.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function isOverdue(dueDate: string): boolean {
  return calculateDaysUntilDue(dueDate) < 0;
}

export function getUpcomingReminders(events: ComplianceEvent[], days: number = 30): ComplianceEvent[] {
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);
  
  return events.filter(event => {
    const due = new Date(event.dueDate);
    return due >= today && due <= futureDate && event.status !== 'completed';
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}
