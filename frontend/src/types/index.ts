// User & Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyId: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export type UserRole = 
  | "super_admin" 
  | "company_admin" 
  | "compliance_officer" 
  | "finance_manager" 
  | "project_manager" 
  | "site_engineer" 
  | "viewer";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
  totpCode?: string;
}

// Company Types
export interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  reraRegistration?: string;
  address: Address;
  subscriptionTier: SubscriptionTier;
  storageQuotaGb: number;
  storageUsedGb: number;
  logo?: string;
  createdAt: string;
}

export type SubscriptionTier = "free" | "starter" | "professional" | "enterprise";

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

// Project Types
export interface Project {
  id: string;
  companyId: string;
  reraProjectId: string;
  name: string;
  location: Address & { latitude?: number; longitude?: number };
  projectType: ProjectType;
  startDate: string;
  expectedCompletion: string;
  actualCompletion?: string;
  totalUnits: number;
  totalAreaSqft: number;
  status: ProjectStatus;
  escrowAccountDetails?: EscrowAccount;
  complianceScore?: number;
  createdBy: string;
  createdAt: string;
}

export type ProjectType = 
  | "residential" 
  | "commercial" 
  | "mixed_use" 
  | "industrial" 
  | "infrastructure";

export type ProjectStatus = "planning" | "ongoing" | "completed" | "on_hold" | "cancelled";

export interface EscrowAccount {
  accountNumber: string;
  bankName: string;
  branch: string;
  currentBalance: number;
  totalCollections: number;
  utilizationPercent: number;
}

// RERA Filing Types
export interface ReraFiling {
  id: string;
  projectId: string;
  quarter: number;
  year: number;
  formType: "QPR" | "APR" | "other";
  constructionProgressPercent: number;
  financialProgressPercent: number;
  escrowUtilizationPercent: number;
  unitsSold: number;
  areaSoldSqft: number;
  revenueRealizedInr: number;
  complianceStatus: ComplianceStatus;
  generatedPdfPath?: string;
  filedDate?: string;
  acknowledgmentNumber?: string;
  createdBy: string;
  approvedBy?: string;
  photos: ReraPhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface ReraPhoto {
  id: string;
  filingId: string;
  photoType: string;
  filePath: string;
  thumbnailPath?: string;
  uploadedAt: string;
  metadata?: Record<string, unknown>;
}

export type ComplianceStatus = "compliant" | "at_risk" | "overdue" | "pending";

// Contractor Types
export interface Contractor {
  id: string;
  companyId: string;
  name: string;
  licenseNumber: string;
  licenseValidFrom: string;
  licenseValidTo: string;
  licenseAuthority: string;
  contactDetails: {
    email: string;
    phone: string;
    address: Address;
  };
  pfCode?: string;
  esiCode?: string;
  gstin?: string;
  pan?: string;
  status: ContractorStatus;
  complianceScore?: number;
  documents: ContractorDocument[];
  createdAt: string;
}

export type ContractorStatus = "active" | "inactive" | "blacklisted" | "under_review";

export interface ContractorDocument {
  id: string;
  contractorId: string;
  documentType: "license" | "insurance" | "gst" | "pan" | "pf" | "esi" | "safety" | "other";
  filePath: string;
  documentNumber?: string;
  validFrom?: string;
  validTo?: string;
  verificationStatus: "pending" | "verified" | "rejected";
  aiConfidenceScore?: number;
  verifiedBy?: string;
  createdAt: string;
}

// Worker Types
export interface Worker {
  id: string;
  contractorId: string;
  projectId: string;
  companyId: string;
  name: string;
  fatherName?: string;
  dateOfBirth?: string;
  gender: "male" | "female" | "other";
  category: WorkerCategory;
  designation: string;
  aadhaarMask?: string;
  panEncrypted?: string;
  bankAccount?: BankAccount;
  dateOfJoining: string;
  dateOfLeaving?: string;
  status: WorkerStatus;
  bocwRegistration?: string;
  uanNumber?: string;
  esiNumber?: string;
  photoUrl?: string;
  createdAt: string;
}

export type WorkerCategory = "skilled" | "semi_skilled" | "unskilled" | "supervisory";
export type WorkerStatus = "active" | "inactive" | "transferred" | "terminated";

export interface BankAccount {
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branchName: string;
  accountHolderName: string;
}

// Attendance Types
export interface AttendanceRecord {
  id: string;
  workerId: string;
  date: string;
  status: AttendanceStatus;
  hoursWorked: number;
  overtimeHours: number;
  siteId?: string;
  markedBy: string;
  createdAt: string;
}

export type AttendanceStatus = "P" | "A" | "H" | "O" | "L" | "W";
// P = Present, A = Absent, H = Half Day, O = Overtime, L = Leave, W = Weekly Off

export interface AttendanceGridData {
  workerId: string;
  workerName: string;
  days: Record<string, AttendanceStatus>;
  totalPresent: number;
  totalAbsent: number;
  totalHalfDay: number;
  totalOvertime: number;
  totalDays: number;
}

// Wage Types
export interface WageCalculation {
  id: string;
  workerId: string;
  monthYear: string;
  daysWorked: number;
  basicWage: number;
  da: number;
  hra: number;
  otherAllowances: number;
  overtimeAmount: number;
  totalEarnings: number;
  pfDeduction: number;
  esiDeduction: number;
  professionalTax: number;
  advanceDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  netPayable: number;
  paymentStatus: PaymentStatus;
  generatedPayslipPath?: string;
  paidDate?: string;
  paymentMode?: "cash" | "bank_transfer" | "cheque";
  createdAt: string;
}

export type PaymentStatus = "pending" | "processed" | "paid" | "failed";

// Document Types
export interface Document {
  id: string;
  projectId?: string;
  companyId: string;
  documentType: DocumentType;
  title: string;
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  version: number;
  status: DocumentStatus;
  folderPath: string;
  tags?: string[];
  uploadedBy: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 
  | "rera_filing" 
  | "labour_register" 
  | "contract" 
  | "invoice" 
  | "receipt" 
  | "photo" 
  | "compliance_certificate" 
  | "safety_report" 
  | "audit_report" 
  | "other";

export type DocumentStatus = "draft" | "pending_approval" | "approved" | "rejected" | "archived";

// Financial Types
export interface FinancialEntry {
  id: string;
  projectId: string;
  companyId: string;
  entryType: "debit" | "credit";
  category: string;
  amount: number;
  gstRate?: number;
  hsnCode?: string;
  tdsSection?: string;
  tdsRate?: number;
  tdsAmount?: number;
  description: string;
  date: string;
  referenceNumber?: string;
  createdBy: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  projectId: string;
  companyId: string;
  invoiceNumber: string;
  partyName: string;
  partyGstin?: string;
  supplyType: "intra_state" | "inter_state";
  lineItems: InvoiceLineItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  isRcm: boolean;
  status: InvoiceStatus;
  dueDate?: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  gstRate: number;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface TDSEntry {
  id: string;
  projectId: string;
  companyId: string;
  section: string;
  payeeName: string;
  payeePan?: string;
  payeeType: "individual" | "company" | "firm" | "other";
  amount: number;
  tdsRate: number;
  tdsAmount: number;
  date: string;
  quarter: number;
  fy: string;
  createdAt: string;
}

// EHS Types
export interface Incident {
  id: string;
  projectId: string;
  companyId: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  description: string;
  location: string;
  dateTime: string;
  reportedBy: string;
  witnesses?: string[];
  photos?: string[];
  rootCause?: string;
  correctiveAction?: string;
  status: IncidentStatus;
  closedAt?: string;
  createdAt: string;
}

export type IncidentType = 
  | "injury" 
  | "near_miss" 
  | "property_damage" 
  | "environmental" 
  | "fire" 
  | "equipment_failure" 
  | "other";

export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentStatus = "reported" | "under_investigation" | "action_pending" | "resolved" | "closed";

export interface SafetyAudit {
  id: string;
  projectId: string;
  companyId: string;
  auditType: string;
  scheduledDate: string;
  conductedDate?: string;
  conductedBy?: string;
  checklistTemplate: string;
  findings?: AuditFinding[];
  score?: number;
  status: AuditStatus;
  nextAuditDate?: string;
  createdAt: string;
}

export interface AuditFinding {
  id: string;
  description: string;
  severity: "minor" | "major" | "critical";
  correctiveAction?: string;
  targetDate?: string;
  completionDate?: string;
  status: "open" | "in_progress" | "closed";
}

export type AuditStatus = "scheduled" | "in_progress" | "completed" | "overdue";

export interface PPEInventory {
  id: string;
  projectId: string;
  itemType: string;
  quantityIssued: number;
  quantityAvailable: number;
  unitCost: number;
  supplier: string;
  expiryDate?: string;
  createdAt: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  companyId: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  entityType?: string;
  entityId?: string;
  priority: "low" | "medium" | "high" | "urgent";
  actionUrl?: string;
  createdAt: string;
}

export type NotificationType = 
  | "compliance_alert" 
  | "deadline_reminder" 
  | "approval_required" 
  | "payment_reminder" 
  | "incident_report" 
  | "system";

// AI & Analytics Types
export interface ComplianceRiskScore {
  projectId: string;
  overallScore: number;
  moduleScores: {
    rera: number;
    labour: number;
    financial: number;
    ehs: number;
  };
  riskFactors: RiskFactor[];
  predictedIssues: PredictedIssue[];
  generatedAt: string;
}

export interface RiskFactor {
  factor: string;
  impact: "low" | "medium" | "high";
  description: string;
}

export interface PredictedIssue {
  module: string;
  issue: string;
  probability: number;
  suggestedAction: string;
}

export interface AnomalyDetection {
  id: string;
  projectId: string;
  module: string;
  anomalyType: string;
  description: string;
  severity: "low" | "medium" | "high";
  detectedAt: string;
  status: "open" | "investigating" | "resolved" | "false_positive";
}

// Dashboard Types
export interface DashboardStats {
  totalProjects: number;
  compliantProjects: number;
  atRiskProjects: number;
  overdueProjects: number;
  reraComplianceScore: number;
  labourComplianceScore: number;
  financialComplianceScore: number;
  ehsSafetyScore: number;
  contractorComplianceRate: number;
  overallHealthScore: number;
}

export interface UpcomingDeadline {
  id: string;
  title: string;
  projectName: string;
  dueDate: string;
  type: "rera_filing" | "license_renewal" | "payment" | "audit" | "other";
  daysRemaining: number;
}

export interface RecentActivity {
  id: string;
  userName: string;
  userAvatar?: string;
  action: string;
  entityType: string;
  entityName: string;
  timestamp: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// Form Types
export interface FormTemplate {
  id: string;
  formCode: string;
  formName: string;
  jurisdiction: string;
  templateHtml: string;
  version: number;
  effectiveFrom: string;
  effectiveTo?: string;
}

// Settings Types
export interface NotificationPreferences {
  userId: string;
  module: string;
  notificationType: string;
  emailEnabled: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  frequency: "immediate" | "daily_digest" | "weekly_digest";
}

export interface IntegrationConfig {
  companyId: string;
  integrationType: "tally" | "sap" | "biometric" | "whatsapp" | "epfo" | "gstn";
  config: Record<string, string>;
  isActive: boolean;
  lastSync?: string;
}

// DPR (Daily Progress Report) Types
export type WeatherCondition = 
  | "sunny" 
  | "cloudy" 
  | "rainy" 
  | "stormy" 
  | "foggy" 
  | "hot" 
  | "cold";

export interface DPR {
  id: string;
  projectId: string;
  companyId: string;
  reportDate: string;
  weatherCondition: WeatherCondition;
  weatherRemarks?: string;
  contractorManpower: DPRContractorManpower[];
  workItems: DPRWorkItem[];
  materialReceipts: DPRMaterialReceipt[];
  equipmentUsage: DPREquipmentUsage[];
  photos: DPRPhoto[];
  delays: DPRDelay[];
  notes?: string;
  status: DPRStatus;
  submittedBy: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type DPRStatus = "draft" | "submitted" | "approved" | "rejected";

export interface DPRContractorManpower {
  contractorId: string;
  contractorName?: string;
  skilled: number;
  unskilled: number;
  supervisor: number;
}

export interface DPRWorkItem {
  id?: string;
  description: string;
  quantity: number;
  unit: string;
  progress: number;
  location?: string;
}

export interface DPRMaterialReceipt {
  id?: string;
  materialName: string;
  quantity: number;
  unit: string;
  supplierName?: string;
  challanNumber?: string;
  remarks?: string;
}

export interface DPREquipmentUsage {
  id?: string;
  equipmentName: string;
  equipmentType: string;
  hoursUsed: number;
  operatorName?: string;
  dieselConsumption?: number;
}

export interface DPRPhoto {
  id: string;
  url: string;
  caption?: string;
  location?: string;
  uploadedAt: string;
  uploadedBy?: string;
}

export interface DPRDelay {
  id?: string;
  type: "weather" | "material" | "labour" | "equipment" | "design" | "other";
  description: string;
  impact: "minor" | "moderate" | "major" | "critical";
}

export interface DPRCreateInput {
  projectId: string;
  reportDate: string;
  weatherCondition: WeatherCondition;
  weatherRemarks?: string;
  contractorManpower: DPRContractorManpower[];
  workItems: DPRWorkItem[];
  materialReceipts: DPRMaterialReceipt[];
  equipmentUsage: DPREquipmentUsage[];
  photos: DPRPhoto[];
  delays: DPRDelay[];
  notes?: string;
  submittedBy: string;
}

// Payment Requisition Types
export interface PaymentRequisition {
  id: string;
  projectId: string;
  projectName?: string;
  contractorId: string;
  contractorName?: string;
  billType: "running" | "final" | "advance" | "retention";
  billNumber: string;
  billDate: string;
  billPeriod: {
    from: string;
    to: string;
  };
  grossAmount: number;
  tdsAmount: number;
  gstAmount: number;
  retentionAmount: number;
  advanceDeduction: number;
  otherDeductions: number;
  netAmount: number;
  workDetails: PaymentWorkDetail[];
  supportingDocuments: PaymentDocument[];
  remarks?: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: PaymentRequisitionStatus;
  approvalWorkflow: PaymentStage[];
  requestedBy: string;
  requestedByName?: string;
  requestedAt: string;
  approvedAt?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentRequisitionStatus = 
  | "draft" 
  | "submitted" 
  | "under_review" 
  | "approved" 
  | "rejected"
  | "partially_paid"
  | "paid";

export interface PaymentWorkDetail {
  id?: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface PaymentDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  uploadedAt: string;
}

export interface PaymentStage {
  id: string;
  stage: number;
  role: string;
  approverName?: string;
  approverId?: string;
  status: "pending" | "approved" | "rejected" | "skipped";
  remarks?: string;
  approvedAt?: string;
  thresholdAmount?: number;
}

export interface PaymentRequisitionCreateInput {
  projectId: string;
  contractorId: string;
  billType: "running" | "final" | "advance" | "retention";
  billNumber: string;
  billDate: string;
  billPeriod: {
    from: string;
    to: string;
  };
  grossAmount: number;
  tdsAmount: number;
  gstAmount: number;
  retentionAmount: number;
  advanceDeduction: number;
  otherDeductions: number;
  netAmount: number;
  workDetails: PaymentWorkDetail[];
  supportingDocuments: PaymentDocument[];
  remarks?: string;
  priority: "low" | "normal" | "high" | "urgent";
  requestedBy: string;
}

// Re-export new types for construction compliance
export * from './reraTools';
export * from './bocw';
export * from './clra';
export * from './taxExposure';
export * from './dpdp';