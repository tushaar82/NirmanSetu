/**
 * BOCW (Building and Other Construction Workers) Act Compliance Types
 * Based on Maharashtra BOCW Welfare Board requirements
 */

// BOCW Welfare Cess Calculator Types
export interface BocwCessInput {
  projectId: string;
  constructionCost: number; // Total cost excluding land
  landCost?: number;
  projectDurationMonths: number;
  commencementDate: string;
}

export interface BocwCessCalculation {
  projectId: string;
  constructionCost: number;
  cessRate: number; // 1% as per BOCW Act
  cessAmount: number;
  penaltyForDelay?: number; // 2% per month
  totalPayable: number;
  
  // Payment schedule
  paymentDeadline: string;
  isOverdue: boolean;
  daysOverdue: number;
  
  // Authority details based on Nashik location
  approvingAuthority: {
    type: 'municipal_corporation' | 'city_council' | 'grampanchayat' | 'public_enterprise';
    name: string;
    officer: string;
  };
  
  // Summary
  calculationBreakdown: {
    baseAmount: number;
    cessRate: number;
    cessAmount: number;
    penalty: number;
    total: number;
  };
}

// BOCW Worker Enrollment Types
export interface BocwWorkerEnrollment {
  id: string;
  workerId: string;
  projectId: string;
  enrollmentDate: string;
  status: 'pending' | 'enrolled' | 'rejected' | 'suspended';
  
  // Eligibility - 90 days requirement
  eligibility: {
    daysWorkedInLast12Months: number;
    meets90DayRequirement: boolean;
    workHistory: WorkPeriod[];
    certificateGenerated: boolean;
    certificatePath?: string;
  };
  
  // BOCW Registration
  bocwRegistrationNumber?: string;
  registrationDate?: string;
  welfareBoardId?: string;
  
  // Form V submission
  formVSubmitted: boolean;
  formVPath?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface WorkPeriod {
  startDate: string;
  endDate: string;
  projectId: string;
  projectName: string;
  contractorId: string;
  contractorName: string;
  daysWorked: number;
  verified: boolean;
}

// BOCW Welfare Schemes
export interface BocwWelfareScheme {
  id: string;
  schemeType: BocwSchemeType;
  name: string;
  description: string;
  benefitAmount: number;
  eligibilityCriteria: string[];
  documentsRequired: string[];
}

export type BocwSchemeType = 
  | 'education'
  | 'health'
  | 'social_security'
  | 'death_benefits'
  | 'housing'
  | 'marriage'
  | 'maternity';

// Welfare Benefits Tracking
export interface WorkerWelfareBenefit {
  id: string;
  workerId: string;
  enrollmentId: string;
  schemeType: BocwSchemeType;
  benefitAmount: number;
  applicationDate: string;
  status: 'applied' | 'under_review' | 'approved' | 'disbursed' | 'rejected';
  approvalDate?: string;
  disbursementDate?: string;
  disbursementMode?: 'bank_transfer' | 'cash' | 'cheque';
  bankReference?: string;
  documents: WelfareDocument[];
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WelfareDocument {
  type: string;
  path: string;
  uploadedAt: string;
  verified: boolean;
}

// Pre-defined BOCW Schemes (2025-2026 rates)
export const BOCW_SCHEMES: BocwWelfareScheme[] = [
  {
    id: 'scheme_education_primary',
    schemeType: 'education',
    name: 'Education Assistance - Primary/Secondary',
    description: 'Financial assistance for education of worker\'s children',
    benefitAmount: 2500,
    eligibilityCriteria: ['Worker enrolled for 90+ days', 'Child enrolled in recognized school'],
    documentsRequired: ['School admission certificate', 'Fee receipt', 'Bonafide certificate'],
  },
  {
    id: 'scheme_education_higher',
    schemeType: 'education',
    name: 'Education Assistance - Higher Secondary',
    description: 'Financial assistance for higher secondary education',
    benefitAmount: 5000,
    eligibilityCriteria: ['Worker enrolled for 90+ days', 'Child passed 10th standard'],
    documentsRequired: ['12th standard admission certificate', 'Fee receipt', 'Marksheet'],
  },
  {
    id: 'scheme_education_professional',
    schemeType: 'education',
    name: 'Education Assistance - Professional Degree',
    description: 'Financial assistance for medical/engineering degrees',
    benefitAmount: 100000,
    eligibilityCriteria: ['Worker enrolled for 1+ year', 'Child secured admission in medical/engineering college'],
    documentsRequired: ['College admission letter', 'Fee structure', 'Entrance exam rank card'],
  },
  {
    id: 'scheme_health_disability',
    schemeType: 'health',
    name: 'Disability Assistance',
    description: 'Financial assistance for permanent disability due to accident',
    benefitAmount: 200000,
    eligibilityCriteria: ['Worker enrolled', 'Permanent disability certificate from competent authority'],
    documentsRequired: ['Medical certificate', 'Disability certificate', 'Accident report'],
  },
  {
    id: 'scheme_social_marriage',
    schemeType: 'social_security',
    name: 'Marriage Assistance',
    description: 'Reimbursement for first marriage of worker',
    benefitAmount: 30000,
    eligibilityCriteria: ['Worker enrolled for 1+ year', 'First marriage'],
    documentsRequired: ['Marriage certificate', 'Age proof', 'Declaration'],
  },
  {
    id: 'scheme_death_accidental',
    schemeType: 'death_benefits',
    name: 'Accidental Death Benefits',
    description: 'Financial assistance to family in case of accidental death',
    benefitAmount: 500000,
    eligibilityCriteria: ['Worker enrolled at time of death', 'Death due to accident at work'],
    documentsRequired: ['Death certificate', 'Police FIR', 'Post-mortem report', 'Employment proof'],
  },
  {
    id: 'scheme_death_natural',
    schemeType: 'death_benefits',
    name: 'Natural Death Benefits',
    description: 'Financial assistance to family in case of natural death',
    benefitAmount: 200000,
    eligibilityCriteria: ['Worker enrolled for 3+ years', 'Death due to natural causes'],
    documentsRequired: ['Death certificate', 'Medical history', 'Employment proof'],
  },
  {
    id: 'scheme_housing',
    schemeType: 'housing',
    name: 'Housing Interest Subsidy',
    description: 'Interest subsidy on home loans',
    benefitAmount: 0, // Varies based on loan amount
    eligibilityCriteria: ['Worker enrolled for 2+ years', 'Home loan up to Rs. 6 lakhs'],
    documentsRequired: ['Loan sanction letter', 'Property documents', 'Income proof'],
  },
];

// 90-Day Certificate Types
export interface NinetyDayCertificate {
  id: string;
  workerId: string;
  workerName: string;
  projectId: string;
  projectName: string;
  contractorId: string;
  contractorName: string;
  certificateNumber: string;
  issueDate: string;
  validUntil: string;
  
  // Work details
  workPeriods: WorkPeriod[];
  totalDaysWorked: number;
  daysInLast12Months: number;
  
  // Certification
  issuedBy: string;
  issuerRole: 'contractor' | 'developer';
  digitalSignature?: string;
  certificatePath: string;
  
  // Verification
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  
  createdAt: string;
}

// DTOs
export interface CreateBocwEnrollmentDTO {
  workerId: string;
  projectId: string;
}

export interface ApplyForWelfareBenefitDTO {
  enrollmentId: string;
  schemeType: BocwSchemeType;
  documents: WelfareDocument[];
}

export interface Generate90DayCertificateDTO {
  workerId: string;
  projectId: string;
  workPeriods: string[]; // IDs of verified work periods
}
