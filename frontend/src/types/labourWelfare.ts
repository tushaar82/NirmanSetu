/**
 * Labour Welfare Compliance Types
 * PF, ESI, Wages, Contract Labour, and other labour law compliance
 */

// PF Compliance Types
export interface PFCompliance {
  id: string;
  projectId: string;
  month: string; // YYYY-MM
  status: PFComplianceStatus;
  challanDetails: ChallanDetails;
  ecrDetails: ECRDetails;
  contributions: PFContributions;
  filingDeadline: string;
  filingDate: string | null;
  delayDays: number;
  penaltyAmount: number;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export type PFComplianceStatus = 'filed' | 'pending' | 'overdue' | 'partial';

export interface ChallanDetails {
  challanNumber: string;
  challanDate: string;
  epfoRegion: string;
  establishmentCode: string;
  amount: number;
  paymentMode: 'online' | 'offline';
  transactionId?: string;
  documentUrl?: string;
}

export interface ECRDetails {
  ecrNumber: string;
  ecrDate: string;
  totalMembers: number;
  newJoinings: number;
  exits: number;
  wages: number;
  employeeShare: number;
  employerShare: number;
  adminCharges: number;
  edliCharges: number;
  totalContribution: number;
}

export interface PFContributions {
  employeeShare: number;
  employerShare: number;
  adminCharges: number;
  inspectionCharges: number;
  edliCharges: number;
  edliAdminCharges: number;
  total: number;
}

// ESI Compliance Types
export interface ESICompliance {
  id: string;
  projectId: string;
  month: string; // YYYY-MM
  status: ESIComplianceStatus;
  challanDetails: ESIChallanDetails;
  contributions: ESIContributions;
  ipRegistrations: IPRegistration[];
  filingDeadline: string;
  filingDate: string | null;
  delayDays: number;
  penaltyAmount: number;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export type ESIComplianceStatus = 'filed' | 'pending' | 'overdue' | 'partial';

export interface ESIChallanDetails {
  challanNumber: string;
  challanDate: string;
  esiRegion: string;
  employerCode: string;
  amount: number;
  paymentMode: 'online' | 'offline';
  transactionId?: string;
  documentUrl?: string;
}

export interface ESIContributions {
  employeeShare: number;
  employerShare: number;
  totalWages: number;
  totalContribution: number;
  employeeCount: number;
}

export interface IPRegistration {
  ipNumber: string;
  name: string;
  aadhaarNumber: string;
  dateOfJoining: string;
  wages: number;
  status: 'active' | 'inactive';
}

// Minimum Wage Compliance
export interface WageCompliance {
  id: string;
  projectId: string;
  category: WageCategory;
  state: string;
  zone: 'urban' | 'rural' | 'industrial';
  minimumWage: number;
  actualWage: number;
  complianceStatus: 'compliant' | 'non_compliant' | 'partial';
  varianceAmount: number;
  variancePercent: number;
  effectiveDate: string;
  revisionDate: string;
  notificationNumber: string;
  workersAffected: number;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export type WageCategory = 
  | 'unskilled' 
  | 'semi_skilled' 
  | 'skilled' 
  | 'highly_skilled' 
  | 'clerical' 
  | 'supervisory';

// Contract Labour License Compliance
export interface ContractLabourLicense {
  id: string;
  projectId: string;
  contractorId: string;
  contractorName: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  validTill: string;
  maxWorkersAllowed: number;
  currentWorkers: number;
  renewalStatus: 'valid' | 'expiring_soon' | 'expired' | 'pending_renewal';
  renewalApplicationDate: string | null;
  renewalReceiptNumber: string | null;
  principalEmployer: string;
  natureOfWork: string;
  licenseFee: number;
  securityDeposit: number;
  documentUrl: string;
  createdAt: string;
  updatedAt: string;
}

// Maternity Benefit Compliance
export interface MaternityBenefitCompliance {
  id: string;
  projectId: string;
  employeeId: string;
  employeeName: string;
  uanNumber: string;
  expectedDeliveryDate: string;
  leaveStartDate: string;
  leaveEndDate: string;
  leaveDuration: number;
  benefitAmount: number;
  paymentStatus: 'paid' | 'pending' | 'partial';
  paymentDate: string | null;
  medicalBonus: number;
  nursingBreaks: boolean;
  crecheFacility: boolean;
  createdAt: string;
  updatedAt: string;
}

// Bonus & Gratuity Compliance
export interface BonusCompliance {
  id: string;
  projectId: string;
  financialYear: string;
  eligibleEmployees: number;
  totalBonusPaid: number;
  minimumBonusRate: number; // 8.33%
  maximumBonusRate: number; // 20%
  applicableRate: number;
  salaryCeiling: number; // ₹21,000
  paymentDeadline: string;
  paymentDate: string | null;
  status: 'paid' | 'pending' | 'overdue';
  createdAt: string;
  updatedAt: string;
}

export interface GratuityCompliance {
  id: string;
  projectId: string;
  financialYear: string;
  eligibleEmployees: number;
  totalGratuityProvision: number;
  actualPayments: number;
  insurancePremium: number;
  groupGratuityScheme: boolean;
  nomineeDetailsUpdated: boolean;
  status: 'compliant' | 'non_compliant';
  createdAt: string;
  updatedAt: string;
}

// Labour Welfare Summary
export interface LabourWelfareSummary {
  projectId: string;
  projectName: string;
  month: string;
  pf: {
    status: PFComplianceStatus;
    totalContribution: number;
    memberCount: number;
    filingDeadline: string;
    daysRemaining: number;
    lastFiled: string | null;
  };
  esi: {
    status: ESIComplianceStatus;
    totalContribution: number;
    employeeCount: number;
    filingDeadline: string;
    daysRemaining: number;
    lastFiled: string | null;
  };
  wages: {
    compliantCategories: number;
    totalCategories: number;
    nonCompliantAreas: string[];
  };
  licenses: {
    valid: number;
    expiringSoon: number;
    expired: number;
    total: number;
  };
  maternity: {
    activeCases: number;
    pendingPayments: number;
  };
  overallCompliance: number; // 0-100%
}

// Labour Welfare Alert
export interface LabourWelfareAlert {
  id: string;
  projectId: string;
  type: LabourWelfareAlertType;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  deadline: string;
  daysRemaining: number;
  actionRequired: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export type LabourWelfareAlertType = 
  | 'pf_filing_due'
  | 'esi_filing_due'
  | 'license_expiring'
  | 'wage_non_compliance'
  | 'maternity_benefit_pending'
  | 'bonus_payment_due'
  | 'gratuity_provision_low';

// Form templates
export interface LabourWelfareForm {
  id: string;
  name: string;
  formType: LabourFormType;
  description: string;
  requiredFields: string[];
  frequency: 'monthly' | 'quarterly' | 'half_yearly' | 'annual' | 'one_time';
  dueDate: string | null;
  templateUrl: string;
}

export type LabourFormType = 
  | 'FORM_5A' // Declaration of Ownership/Establishment
  | 'FORM_9' // Declaration of Manager
  | 'FORM_12A' // Statement of Contributions
  | 'FORM_3A' // Individual Contribution Card
  | 'FORM_6A' // Consolidated Contribution Statement
  | 'FORM_13' // Transfer Claim Form
  | 'FORM_19' // Claim for PF Withdrawal
  | 'FORM_10C' // Claim for Pension Fund
  | 'FORM_31' // Advance Claim Form
  | 'FORM_ECR' // Electronic Challan cum Return
  | 'ESI_FORM_1' // Declaration Form
  | 'ESI_FORM_1A' // Family Declaration
  | 'ESI_FORM_6' // Return of Contributions
  | 'ESI_FORM_37' // Accident Report
  | 'CLRA_LICENCE' // Contract Labour License
  | 'CLRA_FORM_XIII'; // Employment Card

// Create/Update DTOs
export interface CreatePFComplianceDTO {
  projectId: string;
  month: string;
  challanDetails: Partial<ChallanDetails>;
  ecrDetails: Partial<ECRDetails>;
  contributions: Partial<PFContributions>;
  filingDeadline: string;
  remarks?: string;
}

export interface CreateESIComplianceDTO {
  projectId: string;
  month: string;
  challanDetails: Partial<ESIChallanDetails>;
  contributions: Partial<ESIContributions>;
  filingDeadline: string;
  remarks?: string;
}

export interface CreateWageComplianceDTO {
  projectId: string;
  category: WageCategory;
  state: string;
  zone: 'urban' | 'rural' | 'industrial';
  minimumWage: number;
  actualWage: number;
  effectiveDate: string;
  notificationNumber: string;
}

export interface CreateMaternityBenefitDTO {
  projectId: string;
  employeeId: string;
  employeeName: string;
  uanNumber: string;
  expectedDeliveryDate: string;
  leaveStartDate: string;
  leaveDuration: number;
  benefitAmount: number;
  medicalBonus?: number;
}
