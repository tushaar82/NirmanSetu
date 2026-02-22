// Export all API modules
export { apiClient, uploadFile } from "./client";
export { authApi } from "./auth.api";
export { projectsApi } from "./projects.api";
export { workersApi, wagesApi } from "./workers.api";
export { attendanceApi } from "./attendance.api";
export { reraApi } from "./rera.api";
export { financialApi } from "./financial.api";
export { documentsApi } from "./documents.api";
export { dprApi } from "./dpr.api";
export { paymentsApi } from "./payments.api";
export { labourWelfareApi } from "./labourWelfare.api";
export { costControlApi } from "./costControl.api";
export { complianceApi } from "./compliance.api";

// New Construction Compliance APIs
export { reraToolsApi, reraThresholdApi, form3CertificationApi, escrowApi } from "./reraTools.api";
export { bocwApi, bocwCessApi, bocwEnrollmentApi, welfareBenefitsApi, ninetyDayCertificateApi } from "./bocw.api";
export { clraApi, musterRollApi, wagesRegisterApi, contractorLicenseApi, serviceCertificateApi, clraComplianceApi, clraFormsApi } from "./clra.api";  // Export clraFormsApi for CLRA Forms components
export { taxExposureDashboardApi, taxExposureApi, gstReturnsApi, rcmApi, taxAlertsApi, tdsApi } from "./taxExposure.api";
export { dpdpApi, consentApi, aadhaarApi, dataBreachApi, dprApi as dpdpDprApi, sdfComplianceApi, consentTemplatesApi } from "./dpdp.api";
