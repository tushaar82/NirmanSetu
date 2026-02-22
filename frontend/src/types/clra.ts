/**
 * CLRA (Contract Labour Regulation and Abolition) Act Types
 * Maharashtra Contract Labour Rules, 1971
 * Statutory Forms: XVI, XVII, XVIII, V, XV
 */

// Form XVI - Muster Roll
export interface FormXVI_MusterRoll {
  id: string;
  projectId: string;
  contractorId: string;
  monthYear: string; // YYYY-MM
  
  // Header Information
  establishmentName: string;
  establishmentAddress: string;
  principalEmployerName: string;
  natureOfWork: string;
  locationOfWork: string;
  
  // Daily entries
  dailyEntries: MusterRollEntry[];
  
  // Summary
  summary: {
    totalWorkers: number;
    totalManDays: number;
    totalOvertimeHours: number;
    totalRestDays: number;
    totalLeaveDays: number;
    totalAbsentDays: number;
  };
  
  // Compliance
  displayedAtSite: boolean;
  displayedFrom: string;
  displayedUntil: string;
  
  // Signatures
  preparedBy: string;
  preparedDate: string;
  contractorSignature?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface MusterRollEntry {
  id: string;
  musterRollId: string;
  workerId: string;
  workerName: string;
  fatherOrHusbandName: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  designation: string;
  
  // Daily attendance for the month (1-31)
  attendance: Record<number, AttendanceCode>;
  
  // Summary for the worker
  daysPresent: number;
  daysAbsent: number;
  restDays: number;
  leaveDays: number;
  overtimeHours: number;
  
  // Remarks
  remarks?: string;
}

export type AttendanceCode = 
  | 'P'  // Present
  | 'A'  // Absent
  | 'H'  // Holiday
  | 'W'  // Weekly Off
  | 'L'  // Leave
  | 'HD' // Half Day
  | 'NH' // National Holiday
  | 'X'; // Not applicable (for months with < 31 days)

// Form XVII - Register of Wages
export interface FormXVII_WagesRegister {
  id: string;
  projectId: string;
  contractorId: string;
  wagePeriod: {
    from: string;
    to: string;
  };
  
  // Header Information
  establishmentName: string;
  establishmentAddress: string;
  principalEmployerName: string;
  natureOfWork: string;
  locationOfWork: string;
  
  // Wage Entries
  wageEntries: WageEntry[];
  
  // Summary
  summary: {
    totalWorkers: number;
    totalBasicWages: number;
    totalDA: number;
    totalOvertime: number;
    totalOtherAllowances: number;
    totalGross: number;
    totalDeductions: number;
    totalNetPayable: number;
  };
  
  // Payment Details
  paymentDate: string;
  paymentMode: 'cash' | 'bank_transfer' | 'cheque';
  
  // Signatures
  preparedBy: string;
  contractorSignature?: string;
  dateOfPayment: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface WageEntry {
  id: string;
  wagesRegisterId: string;
  workerId: string;
  serialNumber: number;
  
  // Worker Details
  workerName: string;
  fatherOrHusbandName: string;
  designation: string;
  
  // Wage Rate
  basicWageRate: number;
  dearnessAllowanceRate: number;
  
  // Attendance
  daysWorked: number;
  unitsOfWorkDone?: number;
  dailyOvertimeHours: number;
  
  // Earnings
  basicWages: number;
  dearnessAllowance: number;
  overtimeEarnings: number;
  otherAllowances: number;
  grossWages: number;
  
  // Deductions
  deductions: {
    pf: number;
    esi: number;
    advance: number;
    fines: number;
    damageOrLoss: number;
    other: number;
    total: number;
  };
  
  // Net Payable
  netWagesPaid: number;
  
  // Payment acknowledgment
  dateOfPayment: string;
  signatureOrThumbImpression?: string;
  
  // Remarks
  remarks?: string;
}

// Form XVIII - Combined Register (when wage period < 2 weeks)
export interface FormXVIII_CombinedRegister {
  id: string;
  projectId: string;
  contractorId: string;
  period: {
    from: string;
    to: string;
  };
  
  entries: CombinedRegisterEntry[];
  
  // Same header fields as Form XVI/XVII
  establishmentName: string;
  establishmentAddress: string;
  principalEmployerName: string;
  natureOfWork: string;
  locationOfWork: string;
  
  summary: {
    totalWorkers: number;
    totalManDays: number;
    totalBasicWages: number;
    totalDA: number;
    totalOvertime: number;
    totalNetPayable: number;
  };
  
  createdAt: string;
  updatedAt: string;
}

export interface CombinedRegisterEntry {
  workerId: string;
  workerName: string;
  fatherOrHusbandName: string;
  gender: 'male' | 'female' | 'other';
  designation: string;
  
  // Attendance (for shorter periods)
  daysWorked: number;
  overtimeHours: number;
  
  // Wages
  basicWages: number;
  dearnessAllowance: number;
  overtimeEarnings: number;
  grossWages: number;
  deductions: number;
  netWagesPaid: number;
  
  // Acknowledgment
  dateOfPayment: string;
  signatureOrThumbImpression?: string;
}

// Form V - Certificate by Principal Employer
export interface FormV_ContractorLicense {
  id: string;
  contractorId: string;
  projectId: string;
  formNumber: string;
  issueDate: string;
  
  // Principal Employer Details
  principalEmployerName: string;
  principalEmployerAddress: string;
  principalEmployerRegistration: string;
  
  // Contractor Details
  contractorName: string;
  contractorAddress: string;
  
  // Work Details
  natureOfWork: string;
  locationOfWork: string;
  estimatedDuration: number; // in months
  maxWorkersEmployed: number;
  
  // Certificate Details
  certificateValidFrom: string;
  certificateValidTo: string;
  licenseNumber: string;
  
  // Declaration
  declaration: string;
  principalEmployerSignature: string;
  
  documentPath?: string;
  createdAt: string;
  updatedAt: string;
}

// Form XV - Service Certificate
export interface FormXV_ServiceCertificate {
  id: string;
  workerId: string;
  contractorId: string;
  projectId: string;
  certificateNumber: string;
  issueDate: string;
  
  // Worker Details
  workerName: string;
  fatherOrHusbandName: string;
  address: string;
  
  // Employment Details
  natureOfEmployment: string;
  natureOfWork: string;
  dateOfJoining: string;
  dateOfLeaving: string;
  reasonForLeaving: 'contract_completion' | 'resignation' | 'termination' | 'other';
  
  // Service Details
  totalServicePeriod: string;
  lastDrawnWages: number;
  
  // Signatures
  issuedBy: string;
  contractorSignature: string;
  principalEmployerAcknowledgment: string;
  
  documentPath?: string;
  createdAt: string;
}

// CLRA Compliance Status
export interface CLRAComplianceStatus {
  projectId: string;
  contractorId: string;
  
  // Form compliance
  formV: {
    exists: boolean;
    valid: boolean;
    expiryDate?: string;
  };
  formXVI: {
    currentMonth: boolean;
    displayedAtSite: boolean;
    lastUpdated: string;
  };
  formXVII: {
    currentPeriod: boolean;
    displayedAtSite: boolean;
    lastUpdated: string;
  };
  
  // Overall compliance
  overallStatus: 'compliant' | 'partial' | 'non_compliant';
  violations: string[];
  lastInspectionDate?: string;
}

// DTOs
export interface CreateMusterRollDTO {
  projectId: string;
  contractorId: string;
  monthYear: string;
  establishmentName: string;
  natureOfWork: string;
  locationOfWork: string;
}

export interface CreateWagesRegisterDTO {
  projectId: string;
  contractorId: string;
  wagePeriodFrom: string;
  wagePeriodTo: string;
  establishmentName: string;
  natureOfWork: string;
  locationOfWork: string;
  paymentMode: 'cash' | 'bank_transfer' | 'cheque';
}

export interface CreateServiceCertificateDTO {
  workerId: string;
  contractorId: string;
  projectId: string;
  reasonForLeaving: FormXV_ServiceCertificate['reasonForLeaving'];
}
