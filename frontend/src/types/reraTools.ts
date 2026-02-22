/**
 * RERA Tools and Calculator Types
 * Based on MahaRERA requirements from research.md
 */

// MahaRERA Threshold Calculator Types
export interface ReraThresholdInput {
  landAreaSqm: number;
  totalUnits: number;
  projectType: 'residential' | 'commercial' | 'mixed' | 'plotted' | 'redevelopment';
  phases: number;
  hasOC: boolean;
  marketingStarted: boolean;
}

export interface ReraThresholdResult {
  requiresRegistration: boolean;
  triggeredBy: ('land_area' | 'unit_count' | 'marketing' | 'no_oc')[];
  thresholds: {
    landArea: { required: number; actual: number; exceeded: boolean };
    unitCount: { required: number; actual: number; exceeded: boolean };
  };
  complianceRequirements: {
    escrowRule: boolean;
    qprFiling: boolean;
    qrCodeDisplay: boolean;
  };
  estimatedEscrowLiability: number;
  estimatedProfessionalFees: number;
  timeline: {
    registrationDeadline: string;
    firstQprDue: string;
  };
  warnings: string[];
}

// 70:30 Escrow Rule & Form 3 Certification Types
export interface EscrowAccountStatus {
  projectId: string;
  accountNumber: string;
  bankName: string;
  currentBalance: number;
  totalCollections: number;
  totalWithdrawals: number;
  availableForWithdrawal: number;
  reservedAmount: number; // 70% amount
  utilizationPercent: number;
  complianceStatus: 'compliant' | 'at_risk' | 'non_compliant';
  lastUpdated: string;
}

export interface Form3Certification {
  id: string;
  projectId: string;
  filingId: string;
  quarter: number;
  year: number;
  status: 'draft' | 'submitted' | 'ca_verified' | 'approved' | 'rejected';
  
  // Cost breakdown verified by CA
  landCosts: CostCategory;
  constructionCosts: CostCategory;
  interestCosts: CostCategory;
  statutoryPayments: CostCategory;
  
  // Progress percentages
  physicalProgressPercent: number;
  financialProgressPercent: number;
  
  // Certification amounts
  totalEstimatedCost: number;
  costIncurredToDate: number;
  withdrawalRequested: number;
  withdrawalApproved: number;
  
  // CA Details
  caName: string;
  caRegistrationNumber: string;
  caFirmName: string;
  caUdin: string; // Unique Document Identification Number
  certificationDate: string;
  
  // Supporting documents
  architectForm1Path?: string;
  engineerForm2Path?: string;
  caCertificatePath?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface CostCategory {
  category: 'land' | 'construction' | 'interest' | 'statutory';
  estimatedCost: number;
  actualCost: number;
  variance: number;
  variancePercent: number;
  items: CostItem[];
}

export interface CostItem {
  description: string;
  estimatedAmount: number;
  actualAmount: number;
  supportingDocument?: string;
  verified: boolean;
}

// QPR Filing Types (enhanced)
export interface QPRFilingDetails {
  id: string;
  projectId: string;
  quarter: number;
  year: number;
  dueDate: string;
  filingDate?: string;
  status: 'draft' | 'ready' | 'filed' | 'default';
  
  // Physical Progress
  physicalProgress: {
    excavationPercent: number;
    plinthPercent: number;
    slabsPercent: number;
    finishingPercent: number;
    overallPercent: number;
  };
  
  // Financial Summary
  financialSummary: {
    totalFundsCollected: number;
    totalFundsSpent: number;
    escrowBalance: number;
    percentInEscrow: number;
  };
  
  // Booking Status
  bookingStatus: {
    totalUnits: number;
    bookedUnits: number;
    soldUnits: number;
    allottedUnits: number;
    availableUnits: number;
  };
  
  // Common Areas
  commonAreas: {
    internalRoadsPercent: number;
    waterSupplyPercent: number;
    sewagePercent: number;
    electricityPercent: number;
  };
  
  // Approvals
  approvals: {
    ccStatus: 'obtained' | 'in_progress' | 'pending';
    fireNocStatus: 'obtained' | 'in_progress' | 'pending';
    otherNocs: Record<string, string>;
  };
  
  // QR Code for advertisements
  qrCodeUrl?: string;
  projectUrl?: string;
  
  createdAt: string;
  updatedAt: string;
}

// Create/Update DTOs
export interface CreateForm3CertificationDTO {
  projectId: string;
  quarter: number;
  year: number;
  landCosts: Omit<CostCategory, 'variance' | 'variancePercent'>;
  constructionCosts: Omit<CostCategory, 'variance' | 'variancePercent'>;
  interestCosts: Omit<CostCategory, 'variance' | 'variancePercent'>;
  statutoryPayments: Omit<CostCategory, 'variance' | 'variancePercent'>;
  totalEstimatedCost: number;
  withdrawalRequested: number;
}

export interface UpdateForm3CertificationDTO {
  status?: Form3Certification['status'];
  caName?: string;
  caRegistrationNumber?: string;
  caFirmName?: string;
  caUdin?: string;
  certificationDate?: string;
}
