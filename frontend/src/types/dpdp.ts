/**
 * DPDP (Digital Personal Data Protection) Act, 2023 Types
 * Consent Management and Data Privacy Compliance
 */

// Consent Types
export type DataPrincipalType = 'worker' | 'homebuyer' | 'contractor' | 'vendor' | 'employee';
export type ConsentStatus = 'pending' | 'granted' | 'withdrawn' | 'expired';
export type DataPurpose = 
  | 'bocw_registration'
  | 'payroll_processing'
  | 'attendance_tracking'
  | 'safety_compliance'
  | 'rera_filing'
  | 'gst_compliance'
  | 'marketing'
  | 'legal_compliance'
  | 'insurance_claims'
  | 'welfare_benefits';

export interface ConsentRecord {
  id: string;
  principalId: string;
  principalType: DataPrincipalType;
  principalName: string;
  
  // Consent Details
  consentGiven: boolean;
  consentDate: string;
  consentExpiryDate?: string;
  status: ConsentStatus;
  
  // Purpose specification (DPDP requirement)
  purposes: ConsentPurpose[];
  
  // Data elements consented
  dataElements: DataElementConsent[];
  
  // Notice provided
  noticeProvided: boolean;
  noticeDate: string;
  noticeVersion: string;
  noticeLanguage: string; // e.g., 'en', 'mr' for Marathi
  
  // Method of consent
  consentMethod: 'digital_signature' | 'checkbox' | 'biometric' | 'written';
  ipAddress?: string;
  deviceInfo?: string;
  
  // Withdrawal
  withdrawalDate?: string;
  withdrawalReason?: string;
  
  // Versioning
  version: number;
  previousConsentId?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface ConsentPurpose {
  purpose: DataPurpose;
  description: string;
  isPrimary: boolean;
  isOptional: boolean;
  granted: boolean;
}

export interface DataElementConsent {
  element: string;
  description: string;
  category: 'personal' | 'sensitive' | 'financial' | 'biometric' | 'identity';
  isMandatory: boolean;
  isShared: boolean;
  sharedWith: string[];
  retentionPeriod: number; // in days
  granted: boolean;
}

// Aadhaar Masking
export interface AadhaarData {
  id: string;
  principalId: string;
  principalType: DataPrincipalType;
  
  // Masked Aadhaar (showing only last 4 digits)
  maskedAadhaar: string; // Format: XXXX-XXXX-1234
  
  // Full Aadhaar (encrypted)
  encryptedAadhaar: string;
  encryptionKeyId: string;
  
  // Verification
  isVerified: boolean;
  verifiedDate?: string;
  verificationMethod?: 'otp' | 'biometric' | 'offline_xml';
  
  // Consent linkage
  consentId: string;
  
  // Usage tracking
  accessLog: AadhaarAccessLog[];
  
  createdAt: string;
  updatedAt: string;
}

export interface AadhaarAccessLog {
  id: string;
  aadhaarId: string;
  accessedBy: string;
  accessedAt: string;
  purpose: string;
  action: 'view' | 'verify' | 'share';
  ipAddress: string;
  authorized: boolean;
}

// Data Processing Records
export interface DataProcessingRecord {
  id: string;
  principalId: string;
  principalType: DataPrincipalType;
  
  // Processing details
  processingActivity: string;
  dataCategories: string[];
  purpose: DataPurpose;
  legalBasis: 'consent' | 'legal_obligation' | 'contract' | 'legitimate_interest';
  
  // Data fiduciaries involved
  dataFiduciary: string;
  dataProcessors: string[];
  
  // Location
  storageLocation: string;
  crossBorderTransfer: boolean;
  destinationCountries?: string[];
  
  // Retention
  retentionPeriod: number; // in days
  deletionSchedule: string;
  
  // Security
  securityMeasures: string[];
  encryptionStandard: string;
  
  createdAt: string;
  updatedAt: string;
}

// Data Breach Records
export interface DataBreachRecord {
  id: string;
  
  // Breach details
  discoveryDate: string;
  incidentDate: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  // Affected data
  dataCategories: string[];
  affectedPrincipals: string[];
  affectedCount: number;
  
  // Description
  description: string;
  rootCause: string;
  
  // Response
  containmentMeasures: string[];
  mitigationMeasures: string[];
  
  // Notification
  dpdpBoardNotified: boolean;
  dpdpBoardNotificationDate?: string;
  principalsNotified: boolean;
  principalsNotificationDate?: string;
  
  // Status
  status: 'detected' | 'contained' | 'mitigated' | 'resolved';
  resolutionDate?: string;
  
  createdAt: string;
  updatedAt: string;
}

// Data Principal Rights Requests
export interface DataPrincipalRequest {
  id: string;
  principalId: string;
  principalType: DataPrincipalType;
  
  // Request details
  requestType: 'access' | 'correction' | 'erasure' | 'portability' | 'withdraw_consent';
  requestDate: string;
  description: string;
  
  // Status tracking
  status: 'received' | 'under_review' | 'fulfilled' | 'rejected';
  deadlineDate: string; // 30 days from request
  completionDate?: string;
  
  // Response
  responseDetails?: string;
  rejectionReason?: string;
  
  // Data for portability/erasure
  dataProvided?: string;
  dataFormat?: 'json' | 'csv' | 'xml';
  
  assignedTo?: string;
  
  createdAt: string;
  updatedAt: string;
}

// Significant Data Fiduciary (SDF) Compliance
export interface SDFComplianceStatus {
  companyId: string;
  isSDF: boolean;
  
  // DPO Details
  dataProtectionOfficer?: {
    name: string;
    email: string;
    phone: string;
    appointmentDate: string;
  };
  
  // Compliance requirements
  requirements: {
    dpoAppointed: boolean;
    dataProtectionImpactAssessment: boolean;
    auditTrailMaintained: boolean;
    breachNotificationSystem: boolean;
    consentManagerImplemented: boolean;
  };
  
  // Audit history
  lastAuditDate?: string;
  nextAuditDue?: string;
  auditReports: AuditReport[];
  
  // Compliance score
  complianceScore: number;
}

export interface AuditReport {
  id: string;
  companyId: string;
  auditDate: string;
  auditorName: string;
  auditorFirm: string;
  
  findings: AuditFinding[];
  complianceRating: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement' | 'poor';
  
  reportPath: string;
  createdAt: string;
}

export interface AuditFinding {
  id: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendation: string;
  remediationStatus: 'pending' | 'in_progress' | 'resolved';
  remediationDate?: string;
}

// Consent Notice Templates
export interface ConsentNoticeTemplate {
  id: string;
  version: string;
  language: string;
  principalType: DataPrincipalType;
  
  title: string;
  content: string;
  
  // Structured sections
  dataCollectorInfo: {
    name: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
  };
  
  dataPurposes: ConsentPurpose[];
  dataRetentionInfo: string;
  dataSharingInfo: string;
  rightsInfo: string;
  grievanceInfo: string;
  
  effectiveDate: string;
  isActive: boolean;
}

// DTOs
export interface CreateConsentRecordDTO {
  principalId: string;
  principalType: DataPrincipalType;
  principalName: string;
  purposes: DataPurpose[];
  dataElements: string[];
  consentMethod: ConsentRecord['consentMethod'];
  language: string;
}

export interface UpdateConsentDTO {
  consentId: string;
  purposes?: DataPurpose[];
  status?: ConsentStatus;
  withdrawalReason?: string;
}

export interface CreateDataBreachRecordDTO {
  discoveryDate: string;
  incidentDate: string;
  severity: DataBreachRecord['severity'];
  dataCategories: string[];
  affectedPrincipals: string[];
  description: string;
  rootCause: string;
}

export interface CreateDataPrincipalRequestDTO {
  principalId: string;
  principalType: DataPrincipalType;
  requestType: DataPrincipalRequest['requestType'];
  description: string;
}

// Privacy Notice Content (Marathi translation support)
export const PRIVACY_NOTICE_TEMPLATES: Record<string, ConsentNoticeTemplate> = {
  worker_en: {
    id: 'template_worker_en',
    version: '1.0',
    language: 'en',
    principalType: 'worker',
    title: 'Privacy Notice for Construction Workers',
    content: '',
    dataCollectorInfo: {
      name: '{{companyName}}',
      address: '{{companyAddress}}',
      contactEmail: 'privacy@{{companyDomain}}',
      contactPhone: '{{companyPhone}}',
    },
    dataPurposes: [],
    dataRetentionInfo: 'Your data will be retained for the duration of your employment and 7 years thereafter as per labor laws.',
    dataSharingInfo: 'Your data may be shared with government authorities (BOCW Board, PF/ESI offices) as required by law.',
    rightsInfo: 'You have the right to access, correct, and request deletion of your personal data.',
    grievanceInfo: 'For any privacy-related concerns, contact our Data Protection Officer at dpo@{{companyDomain}}',
    effectiveDate: '2025-01-01',
    isActive: true,
  },
  worker_mr: {
    id: 'template_worker_mr',
    version: '1.0',
    language: 'mr',
    principalType: 'worker',
    title: 'बांधकाम कामगारांसाठी गोपनीयता सूचना',
    content: '',
    dataCollectorInfo: {
      name: '{{companyName}}',
      address: '{{companyAddress}}',
      contactEmail: 'privacy@{{companyDomain}}',
      contactPhone: '{{companyPhone}}',
    },
    dataPurposes: [],
    dataRetentionInfo: 'कामगार कायद्यानुसार आपला डेटा आपल्या रोजगाराच्या कालावधीसाठी आणि त्यानंतर 7 वर्षे जपला जाईल.',
    dataSharingInfo: 'कायद्यानुसार आवश्यक असल्यास आपला डेटा सरकारी प्राधिकरणांसोबत (BOCW बोर्ड, PF/ESI कार्यालये) सामायिक केला जाऊ शकतो.',
    rightsInfo: 'आपल्या वैयक्तिक डेटामध्ये प्रवेश, दुरुस्ती आणि हटविण्याची विनंती करण्याचा अधिकार आपल्याला आहे.',
    grievanceInfo: 'गोपनीयता संबंधित कोणत्याही समस्या साठी, dpo@{{companyDomain}} वर आमच्या डेटा संरक्षण अधिकाऱ्याशी संपर्क साधा.',
    effectiveDate: '2025-01-01',
    isActive: true,
  },
};
