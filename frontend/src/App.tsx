import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { useAuthStore } from "@/stores/authStore";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AppShell } from "@/components/layout/AppShell";

// Landing Page
import { LandingPage } from "@/pages/landing";

// Auth Pages
import { LoginPage } from "@/pages/auth/LoginPage";

// Dashboard
import { DashboardPage } from "@/pages/dashboard/DashboardPage";

// Projects
import { ProjectsPage } from "@/pages/projects";

// RERA Studio
import { RERAProjectListPage, QPRWizardPage, QPRFilingsPage } from "@/pages/rera";

// Labour Center
import { WorkerListPage, AttendanceGridPage } from "@/pages/labour";

// Financial Hub
import { FinancialHubPage } from "@/pages/financial";

// Document Vault
import { DocumentVaultPage } from "@/pages/documents";

// Safety
import { SafetyDashboardPage, IncidentManagementPage } from "@/pages/safety";

// Wage Calculation
import { WageCalculationPage, LabourWelfareDashboardPage } from "@/pages/labour";

// Settings
import {
  SettingsPage,
  UserManagementPage,
  ApprovalMatrixSettingsPage,
} from "@/pages/settings";

// Contractors
import { ContractorsPage, ContractorDetailPage } from "@/pages/contractors";

// DPR (Daily Progress Reports)
import { DPRPage } from "@/pages/dpr";

// Payment Requisitions
import { PaymentRequisitionsPage } from "@/pages/payments";

// Audit Trail
import { AuditTrailPage } from "@/pages/audit";

// Reports
import { ReportsPage } from "@/pages/reports";

// Help
import { HelpPage } from "@/pages/help";

// Compliance Calendar
import { ComplianceCalendarPage } from "@/pages/compliance";

// Project Cost Control
import { ProjectCostControlPage } from "@/pages/cost-control";

// Project Health
import { ProjectHealthPage } from "@/pages/health";

// CLRA (Contract Labour)
import {
  CLRAFormsPage,
  MusterRollPage,
  WagesRegisterPage,
  ContractorLicensesPage,
} from "@/pages/clra";

// BOCW (Building and Other Construction Workers)
import {
  BOCWCessPage,
  BOCWEnrollmentPage,
  BOCWCertificatesPage,
  BOCWWelfarePage,
} from "@/pages/bocw";

// Tax Exposure
import {
  TaxDashboardPage,
  GSTReturnsPage,
  TDSPage,
  RCMPage,
} from "@/pages/tax";

// DPDP (Digital Personal Data Protection)
import {
  ConsentManagementPage,
  AadhaarMaskingPage,
  DataBreachPage,
  SDFCompliancePage,
} from "@/pages/dpdp";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  const { isAuthenticated, hasHydrated } = useAuthStore();

  // Wait for store hydration before rendering
  if (!hasHydrated) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
            }
          />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppShell>
                  <Routes>
                  {/* Dashboard */}
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />

                  {/* Projects */}
                  <Route
                    path="/projects/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ProjectsPage />} />
                          <Route path="*" element={<ProjectsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* RERA Studio */}
                  <Route
                    path="/rera/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="projects" element={<RERAProjectListPage />} />
                          <Route path="qpr" element={<QPRFilingsPage />} />
                          <Route path="projects/:projectId/qpr" element={<QPRWizardPage />} />
                          <Route path="" element={<Navigate to="projects" replace />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Labour Center */}
                  <Route
                    path="/labour/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                          "site_engineer",
                        ]}
                      >
                        <Routes>
                          <Route path="workers" element={<WorkerListPage />} />
                          <Route path="attendance" element={<AttendanceGridPage />} />
                          <Route path="wages" element={<WageCalculationPage />} />
                          <Route path="compliance" element={<LabourWelfareDashboardPage />} />
                          <Route path="" element={<Navigate to="workers" replace />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Financial Hub */}
                  <Route
                    path="/financial/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "finance_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<FinancialHubPage />} />
                          <Route path="*" element={<FinancialHubPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Document Vault */}
                  <Route
                    path="/documents/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "finance_manager",
                          "project_manager",
                          "site_engineer",
                          "viewer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<DocumentVaultPage />} />
                          <Route path="*" element={<DocumentVaultPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Safety & Compliance */}
                  <Route
                    path="/safety/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                          "site_engineer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<SafetyDashboardPage />} />
                          <Route path="dashboard" element={<SafetyDashboardPage />} />
                          <Route path="incidents" element={<IncidentManagementPage />} />
                          <Route path="*" element={<SafetyDashboardPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Settings */}
                  <Route
                    path="/settings/*"
                    element={
                      <RoleGuard
                        allowedRoles={["super_admin", "company_admin"]}
                      >
                        <Routes>
                          <Route path="" element={<SettingsPage />} />
                          <Route path="users" element={<UserManagementPage />} />
                          <Route
                            path="approval-matrix"
                            element={<ApprovalMatrixSettingsPage />}
                          />
                          <Route path="*" element={<SettingsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Reports */}
                  <Route
                    path="/reports/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "finance_manager",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ReportsPage />} />
                          <Route path="*" element={<ReportsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Audit Trail */}
                  <Route
                    path="/audit/*"
                    element={
                      <RoleGuard
                        allowedRoles={["super_admin", "company_admin", "compliance_officer"]}
                      >
                        <Routes>
                          <Route path="" element={<AuditTrailPage />} />
                          <Route path="*" element={<AuditTrailPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Help & Support */}
                  <Route path="/help/*" element={<HelpPage />} />

                  {/* Contractors */}
                  <Route
                    path="/contractors/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                          "site_engineer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ContractorsPage />} />
                          <Route path=":id" element={<ContractorDetailPage />} />
                          <Route path="*" element={<ContractorsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Daily Progress Reports */}
                  <Route
                    path="/dpr/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "project_manager",
                          "site_engineer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<DPRPage />} />
                          <Route path="*" element={<DPRPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Payment Requisitions */}
                  <Route
                    path="/payments/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "finance_manager",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<PaymentRequisitionsPage />} />
                          <Route path="requisitions" element={<PaymentRequisitionsPage />} />
                          <Route path="*" element={<PaymentRequisitionsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Compliance Calendar */}
                  <Route
                    path="/compliance/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "finance_manager",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ComplianceCalendarPage />} />
                          <Route path="calendar" element={<ComplianceCalendarPage />} />
                          <Route path="*" element={<ComplianceCalendarPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Project Cost Control */}
                  <Route
                    path="/cost-control/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "finance_manager",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ProjectCostControlPage />} />
                          <Route path="*" element={<ProjectCostControlPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Project Health */}
                  <Route
                    path="/health/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "project_manager",
                          "compliance_officer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ProjectHealthPage />} />
                          <Route path="*" element={<ProjectHealthPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* CLRA (Contract Labour) */}
                  <Route
                    path="/clra/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<CLRAFormsPage />} />
                          <Route path="forms" element={<CLRAFormsPage />} />
                          <Route path="muster-roll" element={<MusterRollPage />} />
                          <Route path="wages-register" element={<WagesRegisterPage />} />
                          <Route path="licenses" element={<ContractorLicensesPage />} />
                          <Route path="*" element={<CLRAFormsPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* BOCW (Building and Other Construction Workers) */}
                  <Route
                    path="/bocw/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                          "project_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<BOCWCessPage />} />
                          <Route path="cess" element={<BOCWCessPage />} />
                          <Route path="enrollment" element={<BOCWEnrollmentPage />} />
                          <Route path="certificates" element={<BOCWCertificatesPage />} />
                          <Route path="welfare" element={<BOCWWelfarePage />} />
                          <Route path="*" element={<BOCWCessPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* Tax Exposure */}
                  <Route
                    path="/tax/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "finance_manager",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<TaxDashboardPage />} />
                          <Route path="dashboard" element={<TaxDashboardPage />} />
                          <Route path="gst" element={<GSTReturnsPage />} />
                          <Route path="tds" element={<TDSPage />} />
                          <Route path="rcm" element={<RCMPage />} />
                          <Route path="*" element={<TaxDashboardPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* DPDP (Digital Personal Data Protection) */}
                  <Route
                    path="/dpdp/*"
                    element={
                      <RoleGuard
                        allowedRoles={[
                          "super_admin",
                          "company_admin",
                          "compliance_officer",
                        ]}
                      >
                        <Routes>
                          <Route path="" element={<ConsentManagementPage />} />
                          <Route path="consent" element={<ConsentManagementPage />} />
                          <Route path="aadhaar" element={<AadhaarMaskingPage />} />
                          <Route path="breach" element={<DataBreachPage />} />
                          <Route path="sdf" element={<SDFCompliancePage />} />
                          <Route path="*" element={<ConsentManagementPage />} />
                        </Routes>
                      </RoleGuard>
                    }
                  />

                  {/* 404 */}
                  <Route
                    path="*"
                    element={
                      <div className="flex flex-col items-center justify-center h-[60vh]">
                        <h1 className="text-4xl font-bold text-gray-900">
                          404
                        </h1>
                        <p className="text-gray-500 mt-2">
                          Page not found
                        </p>
                      </div>
                    }
                  />
                  </Routes>
                </AppShell>
              </ProtectedRoute>
            }
          />
        </Routes>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
