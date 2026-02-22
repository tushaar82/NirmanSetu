/**
 * Tax Exposure Dashboard Types
 * GST and TDS compliance tracking for construction industry
 * Based on FY 2025-2026 regulations
 */

// GST Types
export interface TaxExposureDashboard {
  projectId: string;
  period: {
    month: number;
    year: number;
    fy: string; // FY 2025-26 format
  };
  
  // Overall Summary
  summary: {
    totalProjectValue: number;
    totalGstLiability: number;
    totalTdsLiability: number;
    netTaxExposure: number;
    inputTaxCreditAvailable: number;
    inputTaxCreditClaimed: number;
    pendingITC: number;
  };
  
  // GST Breakdown
  gstBreakdown: GSTBreakdown;
  
  // TDS Breakdown
  tdsBreakdown: TDSBreakdown;
  
  // RCM Tracking
  rcmLiability: RCMLiability[];
  
  // Alerts
  alerts: TaxAlert[];
  
  createdAt: string;
  updatedAt: string;
}

export interface GSTBreakdown {
  // Output GST (on sales)
  outputGst: {
    residential: {
      affordable: GstCategorySummary; // 1% without ITC
      standard: GstCategorySummary;   // 5% without ITC
    };
    commercial: GstCategorySummary;    // 12% with ITC
    infrastructure: GstCategorySummary; // 18% with ITC (from Sept 2025)
  };
  
  // Input GST (on purchases)
  inputGst: {
    cement: GstInputCategory;      // 28% or 18%
    steel: GstInputCategory;       // 18%
    laborServices: GstInputCategory; // 18%
    otherMaterials: GstInputCategory[];
  };
  
  // Net position
  netGstPayable: number;
  itcEligible: boolean;
  itcReversalRequired: number;
}

export interface GstCategorySummary {
  taxableValue: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  itcAvailable: boolean;
  itcClaimed: number;
}

export interface GstInputCategory {
  category: string;
  hsnCode: string;
  gstRate: number;
  taxableValue: number;
  totalGst: number;
  itcEligible: boolean;
  itcClaimed: number;
  supplierType: 'registered' | 'unregistered' | 'composition';
}

// TDS Types
export interface TDSBreakdown {
  section194C: TDSectionSummary; // Contractors - 1% (individual) / 2% (company)
  section194J: TDSectionSummary; // Professional fees - 10%
  section194I: TDSectionSummary; // Rent - 2% (plant) / 10% (land)
  section194H: TDSectionSummary; // Commission - 5%
  otherSections: TDSSection[];
  
  totalTdsDeducted: number;
  totalTdsPayable: number;
  shortfall: number;
}

export interface TDSectionSummary {
  section: string;
  description: string;
  threshold: number; // FY 2025-26 threshold
  tdsRate: number;
  tdsRateCompany: number;
  transactions: TDSTransaction[];
  totalAmount: number;
  tdsDeducted: number;
}

export interface TDSTransaction {
  id: string;
  payeeName: string;
  payeePan?: string;
  payeeType: 'individual' | 'company' | 'firm' | 'other';
  amount: number;
  tdsRate: number;
  tdsAmount: number;
  date: string;
  quarter: number;
  fy: string;
  invoiceNumber?: string;
  challanNumber?: string;
  status: 'pending' | 'deposited' | 'filed';
}

export interface TDSSection {
  section: string;
  description: string;
  totalAmount: number;
  tdsDeducted: number;
}

// Reverse Charge Mechanism (RCM)
export interface RCMLiability {
  id: string;
  supplierName: string;
  supplierGstin?: string;
  isRegistered: boolean;
  category: 'goods' | 'services';
  description: string;
  hsnSacCode: string;
  taxableValue: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  
  // Input tax credit on RCM
  itcAvailable: boolean;
  itcClaimed: boolean;
  itcClaimedDate?: string;
  
  invoiceDate: string;
  invoiceNumber: string;
  status: 'identified' | 'paid' | 'itc_claimed';
}

// Tax Alerts
export interface TaxAlert {
  id: string;
  type: 'gst' | 'tds' | 'rcm' | 'itc';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  amount?: number;
  dueDate?: string;
  actionRequired: string;
  actionLink?: string;
  acknowledged: boolean;
  createdAt: string;
}

// Embedded Cost Analysis (for residential projects without ITC)
export interface EmbeddedCostAnalysis {
  projectId: string;
  totalConstructionCost: number;
  
  // Material-wise GST impact
  materialCosts: EmbeddedMaterialCost[];
  
  // Total embedded GST
  totalEmbeddedGst: number;
  effectiveGstRate: number;
  
  // Comparison with ITC-eligible projects
  potentialItcIfEligible: number;
  additionalCostDueToBlockedItc: number;
}

export interface EmbeddedMaterialCost {
  material: string;
  hsnCode: string;
  purchaseValue: number;
  gstRate: number;
  gstAmount: number;
  isEmbedded: boolean;
  impactOnProjectCost: number;
}

// Monthly Return Status
export interface MonthlyTaxReturn {
  id: string;
  projectId: string;
  month: number;
  year: number;
  fy: string;
  
  // GST Returns
  gstr1: ReturnFilingStatus;
  gstr3b: ReturnFilingStatus;
  
  // TDS Returns
  tds26Q?: ReturnFilingStatus; // Quarterly
  tds24Q?: ReturnFilingStatus; // Quarterly - salaries
  
  overallStatus: 'compliant' | 'partial' | 'non_compliant';
}

export interface ReturnFilingStatus {
  returnType: string;
  dueDate: string;
  filedDate?: string;
  status: 'pending' | 'filed' | 'late_filed' | 'overdue';
  acknowledgementNumber?: string;
  taxPaid: number;
  interestPaid: number;
  lateFee: number;
}

// DTOs
export interface CalculateTaxExposureDTO {
  projectId: string;
  month: number;
  year: number;
}

export interface RecordRCMPaymentDTO {
  rcmId: string;
  paymentDate: string;
  challanNumber: string;
  amount: number;
}

export interface ClaimITCDTO {
  invoiceId: string;
  claimDate: string;
  gstr3bPeriod: string;
}

// Pre-defined GST rates for construction (FY 2025-2026)
export const GST_RATES = {
  residential: {
    affordable: { rate: 1, itcAllowed: false },
    standard: { rate: 5, itcAllowed: false },
  },
  commercial: { rate: 12, itcAllowed: true },
  infrastructure: { rate: 18, itcAllowed: true },
  readyToMove: { rate: 0, itcAllowed: false },
  materials: {
    cement: { rate: 28, hsn: '2523' },
    steel: { rate: 18, hsn: '72' },
    sand: { rate: 5, hsn: '2505' },
    stone: { rate: 5, hsn: '2516' },
    laborServices: { rate: 18, sac: '9954' },
  },
};

// TDS rates and thresholds (FY 2025-2026)
export const TDS_RATES = {
  section194C: {
    description: 'Payments to Contractors',
    individual: 1,
    company: 2,
    threshold: 30000, // Per transaction
    annualThreshold: 100000,
  },
  section194J: {
    description: 'Professional Fees',
    rate: 10,
    threshold: 50000, // Increased from 30,000 in FY 2025-26
  },
  section194I: {
    description: 'Rent',
    plantMachinery: 2,
    landBuilding: 10,
    threshold: 240000, // Annual
  },
  section194H: {
    description: 'Commission/Brokerage',
    rate: 5,
    threshold: 15000, // Annual
  },
};
