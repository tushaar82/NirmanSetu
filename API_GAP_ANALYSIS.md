# NirmanSetu API Gap Analysis

## Executive Summary

This document identifies gaps between the frontend API expectations and the backend implementations. The backend is missing two major routers (BOCW and CLRA) and has partial implementations for several others.

---

## Critical Missing Routers

### 1. BOCW Router (`/bocw/*`) - COMPLETELY MISSING

**Frontend File:** [`frontend/src/api/bocw.api.ts`](frontend/src/api/bocw.api.ts)

**Expected Endpoints (35+ endpoints):**

#### BOCW Cess API
| Method | Endpoint | Status |
|--------|----------|--------|
| POST | `/bocw/cess-calculate` | ❌ MISSING |
| GET | `/bocw/projects/{projectId}/cess` | ❌ MISSING |
| POST | `/bocw/projects/{projectId}/cess/payment` | ❌ MISSING |
| GET | `/bocw/projects/{projectId}/cess/payments` | ❌ MISSING |

#### BOCW Enrollment API
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/bocw/enrollments` | ❌ MISSING |
| GET | `/bocw/enrollments/{id}` | ❌ MISSING |
| GET | `/bocw/enrollments/worker/{workerId}` | ❌ MISSING |
| POST | `/bocw/enrollments` | ❌ MISSING |
| PATCH | `/bocw/enrollments/{id}/status` | ❌ MISSING |
| GET | `/bocw/workers/{workerId}/eligibility` | ❌ MISSING |
| GET | `/bocw/enrollments/pending-certification` | ❌ MISSING |

#### Welfare Benefits API
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/bocw/schemes` | ❌ MISSING |
| GET | `/bocw/schemes/{id}` | ❌ MISSING |
| GET | `/bocw/workers/{workerId}/eligible-schemes` | ❌ MISSING |
| POST | `/bocw/benefits/apply` | ❌ MISSING |
| GET | `/bocw/benefits/applications` | ❌ MISSING |
| GET | `/bocw/benefits/applications/{id}` | ❌ MISSING |
| PATCH | `/bocw/benefits/applications/{id}` | ❌ MISSING |
| GET | `/bocw/projects/{projectId}/benefits/statistics` | ❌ MISSING |

#### 90-Day Certificate API
| Method | Endpoint | Status |
|--------|----------|--------|
| POST | `/bocw/certificates/90day` | ❌ MISSING |
| GET | `/bocw/workers/{workerId}/certificates` | ❌ MISSING |
| GET | `/bocw/certificates/{id}` | ❌ MISSING |
| GET | `/bocw/certificates/{id}/download` | ❌ MISSING |
| POST | `/bocw/certificates/{id}/verify` | ❌ MISSING |

**Note:** Backend has partial BOCW support in [`/compliance/bocw/*`](backend/app/routers/compliance.py:122) but with different data models and endpoints.

---

### 2. CLRA Router (`/clra/*`) - COMPLETELY MISSING

**Frontend File:** [`frontend/src/api/clra.api.ts`](frontend/src/api/clra.api.ts)

**Expected Endpoints (30+ endpoints):**

#### Muster Roll API (Form XVI)
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/clra/muster-rolls` | ❌ MISSING |
| GET | `/clra/muster-rolls/{id}` | ❌ MISSING |
| GET | `/clra/muster-rolls/month` | ❌ MISSING |
| POST | `/clra/muster-rolls` | ❌ MISSING |
| PATCH | `/clra/muster-rolls/{id}/attendance` | ❌ MISSING |
| PATCH | `/clra/muster-rolls/{id}/display` | ❌ MISSING |
| POST | `/clra/muster-rolls/{id}/generate-pdf` | ❌ MISSING |
| GET | `/clra/workers/{workerId}/attendance` | ❌ MISSING |

#### Wages Register API (Form XVII)
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/clra/wages-registers` | ❌ MISSING |
| GET | `/clra/wages-registers/{id}` | ❌ MISSING |
| GET | `/clra/wages-registers/period` | ❌ MISSING |
| POST | `/clra/wages-registers` | ❌ MISSING |
| POST | `/clra/wages-registers/{id}/calculate` | ❌ MISSING |
| PATCH | `/clra/wages-registers/{id}/entries/{entryId}` | ❌ MISSING |
| PATCH | `/clra/wages-registers/{id}/entries/{entryId}/payment` | ❌ MISSING |
| POST | `/clra/wages-registers/{id}/generate-pdf` | ❌ MISSING |

#### Contractor License API (Form V)
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/clra/licenses` | ❌ MISSING |
| GET | `/clra/licenses/{id}` | ❌ MISSING |
| POST | `/clra/licenses` | ❌ MISSING |
| POST | `/clra/licenses/{id}/renew` | ❌ MISSING |
| POST | `/clra/licenses/{id}/generate-pdf` | ❌ MISSING |

#### Service Certificate API (Form XV)
| Method | Endpoint | Status |
|--------|----------|--------|
| GET | `/clra/service-certificates` | ❌ MISSING |
| GET | `/clra/service-certificates/{id}` | ❌ MISSING |
| POST | `/clra/service-certificates` | ❌ MISSING |
| POST | `/clra/service-certificates/{id}/generate-pdf` | ❌ MISSING |

**Note:** Backend has only [`/compliance/clra/registrations`](backend/app/routers/compliance.py:261) (GET, POST) - missing all form-related endpoints.

---

## Partially Implemented Routers

### 3. Approval Matrix Router - PARTIAL

**Backend File:** [`backend/app/routers/approval_matrix.py`](backend/app/routers/approval_matrix.py)

**Existing Endpoints:**
- ✅ `/approval-matrix/configurations` (GET, POST)
- ✅ `/approval-matrix/configurations/{id}` (PUT, DELETE)
- ✅ `/approval-matrix/workflows` (GET, POST)
- ✅ `/approval-matrix/workflows/{id}/steps` (GET, POST)
- ✅ `/approval-matrix/requests` (GET)

**Missing Endpoints:**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| GET | `/approval-matrix/workflows/{id}` | `getWorkflow` |
| PUT | `/approval-matrix/workflows/{id}` | `updateWorkflow` |
| DELETE | `/approval-matrix/workflows/{id}` | `deleteWorkflow` |
| PATCH | `/approval-matrix/workflows/{id}/toggle` | `toggleWorkflowStatus` |
| GET | `/approval-matrix/rules` | `getRules` |
| POST | `/approval-matrix/rules` | `createRule` |
| PUT | `/approval-matrix/rules/{id}` | `updateRule` |
| DELETE | `/approval-matrix/rules/{id}` | `deleteRule` |
| GET | `/approval-matrix/approvals/pending` | `getPendingApprovals` |
| GET | `/approval-matrix/approvals/history` | `getApprovalHistory` |
| POST | `/approval-matrix/approvals/submit` | `submitForApproval` |
| GET | `/approval-matrix/approvals/{id}` | `getApprovalInstance` |
| POST | `/approval-matrix/approvals/{id}/process` | `processApproval` |
| GET | `/approval-matrix/summary` | `getSummary` |
| POST | `/approval-matrix/validate` | `validateApprovalRequirements` |

---

### 4. Project Health Router - PARTIAL

**Backend File:** [`backend/app/routers/project_health.py`](backend/app/routers/project_health.py)

**Existing Endpoints:**
- ✅ `/project-health/projects/{id}/health` (GET)
- ✅ `/project-health/projects/{id}/metrics` (GET, POST)
- ✅ `/project-health/projects/{id}/risks` (GET)

**Missing Endpoints (Frontend using MOCK DATA):**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| GET | `/project-health/scores` | `getHealthScores` |
| POST | `/project-health/scores` | `createHealthScore` |
| GET | `/project-health/scores/{id}` | `getHealthScoreById` |
| PUT | `/project-health/scores/{id}` | `updateHealthScore` |
| POST | `/project-health/scores/{id}/recalculate` | `recalculateHealthScore` |
| DELETE | `/project-health/scores/{id}` | `deleteHealthScore` |
| GET | `/project-health/summaries` | `getHealthSummaries` |
| POST | `/project-health/risks` | `createRisk` |
| GET | `/project-health/risks/{id}` | `getRiskById` |
| PUT | `/project-health/risks/{id}` | `updateRisk` |
| DELETE | `/project-health/risks/{id}` | `deleteRisk` |
| POST | `/project-health/risks/bulk-action` | `bulkRiskAction` |
| GET | `/project-health/alerts` | `getAlerts` |
| POST | `/project-health/alerts/{id}/acknowledge` | `acknowledgeAlert` |
| POST | `/project-health/alerts/{id}/dismiss` | `dismissAlert` |
| GET | `/project-health/recommendations` | `getRecommendations` |
| POST | `/project-health/recommendations/{id}/implement` | `implementRecommendation` |
| GET | `/project-health/trends` | `getTrends` |
| GET | `/project-health/benchmarks` | `getBenchmarks` |

---

### 5. Tax Exposure Router - PARTIAL

**Backend File:** [`backend/app/routers/tax_exposure.py`](backend/app/routers/tax_exposure.py)

**Existing Endpoints:**
- ✅ `/tax-exposure/dashboard` (GET)
- ✅ `/tax-exposure/gst-obligations` (GET, POST)
- ✅ `/tax-exposure/gst-obligations/{id}/file` (POST)
- ✅ `/tax-exposure/tds-obligations` (GET, POST)

**Missing Endpoints:**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| GET | `/tax-exposure/projects/{id}` | `getDashboard` |
| POST | `/tax-exposure/calculate` | `calculate` |
| GET | `/tax-exposure/projects/{id}/embedded-costs` | `getEmbeddedCostAnalysis` |
| PATCH | `/tax-exposure/projects/{id}/gst-classification` | `updateGstClassification` |
| GET | `/tax-exposure/projects/{id}/returns` | `getMonthlyReturn` |
| GET | `/tax-exposure/projects/{id}/returns/history` | `getReturnHistory` |
| POST | `/tax-exposure/projects/{id}/returns/file` | `fileReturn` |
| POST | `/tax-exposure/projects/{id}/itc-claim` | `claimITC` |
| GET | `/tax-exposure/projects/{id}/rcm-liability` | `getRCMLiability` |
| POST | `/tax-exposure/projects/{id}/rcm-payment` | `recordRCMPayment` |
| GET | `/tax-exposure/alerts` | `getTaxAlerts` |
| POST | `/tax-exposure/alerts/{id}/acknowledge` | `acknowledgeAlert` |
| GET | `/tax-exposure/tds/payments` | `getTDSPayments` |
| POST | `/tax-exposure/tds/payments` | `recordTDSPayment` |

---

### 6. DPDP Router - PARTIAL

**Backend File:** [`backend/app/routers/dpdp.py`](backend/app/routers/dpdp.py)

**Existing Endpoints:**
- ✅ `/dpdp/consent-records` (GET)
- ✅ `/dpdp/consent` (POST)
- ✅ `/dpdp/consent/{id}/withdraw` (POST)
- ✅ `/dpdp/sdf-compliance` (GET, POST)
- ✅ `/dpdp/breach-incidents` (GET, POST)

**Missing Endpoints:**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| GET | `/dpdp/consent` | `getAll` |
| GET | `/dpdp/consent/{id}` | `getById` |
| GET | `/dpdp/consent/active` | `getActiveConsent` |
| PATCH | `/dpdp/consent/{id}` | `update` |
| GET | `/dpdp/consent/analytics` | `getAnalytics` |
| GET | `/dpdp/aadhaar` | `getAll` |
| GET | `/dpdp/aadhaar/{id}` | `getById` |
| POST | `/dpdp/aadhaar` | `create` |
| POST | `/dpdp/aadhaar/{id}/verify` | `verifyAadhaar` |
| POST | `/dpdp/aadhaar/{id}/mask` | `maskAadhaar` |
| GET | `/dpdp/breach/{id}` | `getById` |
| PATCH | `/dpdp/breach/{id}` | `update` |
| POST | `/dpdp/breach/{id}/notify` | `notifyAuthority` |
| GET | `/dpdp/dpr` | `getAll` |
| GET | `/dpdp/dpr/{id}` | `getById` |
| POST | `/dpdp/dpr` | `create` |
| POST | `/dpdp/dpr/{id}/review` | `review` |
| GET | `/dpdp/sdf/{id}` | `getById` |
| POST | `/dpdp/sdf/{id}/audit` | `conductAudit` |
| GET | `/dpdp/consent-templates` | `getAll` |
| POST | `/dpdp/consent-templates` | `create` |

---

### 7. RERA Tools Router - PARTIAL

**Backend File:** [`backend/app/routers/rera_tools.py`](backend/app/routers/rera_tools.py)

**Existing Endpoints:**
- ✅ `/rera-tools/threshold-calculator` (POST)
- ✅ `/rera-tools/threshold-history/{id}` (GET)
- ✅ `/rera-tools/projects/{id}/form3` (GET, POST)
- ✅ `/rera-tools/form3/{id}` (GET)
- ✅ `/rera-tools/projects/{id}/form3/quarter` (GET)

**Missing Endpoints:**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| PATCH | `/rera-tools/form3/{id}` | `update` |
| POST | `/rera-tools/form3/{id}/submit` | `submitForVerification` |
| POST | `/rera-tools/form3/{id}/ca-verify` | `caVerify` |
| POST | `/rera-tools/form3/{id}/generate-pdf` | `generatePdf` |
| GET | `/rera-tools/projects/{id}/withdrawal-preview` | `previewWithdrawal` |
| GET | `/rera-tools/escrow/accounts` | `getAll` |
| GET | `/rera-tools/escrow/accounts/{id}` | `getById` |
| GET | `/rera-tools/projects/{id}/escrow` | `getByProject` |
| POST | `/rera-tools/escrow/accounts` | `create` |
| POST | `/rera-tools/escrow/accounts/{id}/transaction` | `recordTransaction` |
| GET | `/rera-tools/escrow/accounts/{id}/transactions` | `getTransactions` |
| GET | `/rera-tools/escrow/accounts/{id}/utilization` | `getUtilizationReport` |
| GET | `/rera-tools/escrow/compliance-check/{id}` | `checkCompliance` |

---

### 8. Cost Control Router - PARTIAL

**Backend File:** [`backend/app/routers/cost_control.py`](backend/app/routers/cost_control.py)

**Existing Endpoints:** ✅ All major endpoints implemented

**Minor Missing:**
| Method | Endpoint | Frontend Function |
|--------|----------|-------------------|
| GET | `/cost-control/projects/{id}/trends` | `getCostTrends` |
| GET | `/cost-control/projects/{id}/comparison` | `compareWithBudget` |
| POST | `/cost-control/projects/{id}/forecast` | `generateForecast` |
| GET | `/cost-control/variance-reports` | `getVarianceReports` |
| POST | `/cost-control/variance-reports` | `createVarianceReport` |

---

## Data Model Gaps

### Missing Pydantic Models in Backend

The following types are defined in frontend but missing from backend models:

1. **BOCW Types:**
   - `BocwCessInput` / `BocwCessCalculation` (different structure than existing)
   - `BocwWorkerEnrollment`
   - `BocwWelfareScheme`
   - `WorkerWelfareBenefit`
   - `NinetyDayCertificate`

2. **CLRA Types:**
   - `FormXVI_MusterRoll`
   - `FormXVII_WagesRegister`
   - `FormXVIII_CombinedRegister`
   - `FormV_ContractorLicense`
   - `FormXV_ServiceCertificate`

3. **Project Health Types:**
   - `ProjectHealthScore`
   - `ProjectRisk`
   - `HealthAlert`
   - `HealthRecommendation`
   - `HealthTrend`
   - `HealthBenchmark`

4. **Tax Exposure Types:**
   - `TaxExposureDashboard`
   - `EmbeddedCostAnalysis`
   - `MonthlyTaxReturn`
   - `RCMLiability`

5. **DPDP Types:**
   - `ConsentRecord`
   - `AadhaarData`
   - `DataProcessingRecord`
   - `DataBreachRecord`

---

## Recommendations

### Priority 1 (Critical)
1. Create **BOCW Router** with all 35+ endpoints
2. Create **CLRA Router** with all 30+ endpoints
3. Update [`main.py`](backend/app/main.py) to register new routers

### Priority 2 (High)
1. Add missing endpoints to **Approval Matrix Router**
2. Add missing endpoints to **Project Health Router** (replace mock data)
3. Add missing endpoints to **Tax Exposure Router**

### Priority 3 (Medium)
1. Add missing endpoints to **DPDP Router**
2. Add missing endpoints to **RERA Tools Router**
3. Add missing endpoints to **Cost Control Router**

### Priority 4 (Low)
1. Create comprehensive Pydantic models for all missing types
2. Add validation and error handling
3. Implement API documentation

---

## Files to Create/Modify

### New Files to Create:
1. `backend/app/routers/bocw.py` - BOCW welfare cess and enrollment
2. `backend/app/routers/clra.py` - CLRA forms and compliance
3. `backend/app/models/bocw.py` - BOCW data models
4. `backend/app/models/clra.py` - CLRA data models

### Files to Modify:
1. `backend/app/main.py` - Register new routers
2. `backend/app/routers/__init__.py` - Export new routers
3. `backend/app/models/__init__.py` - Export new models
4. `backend/app/routers/approval_matrix.py` - Add missing endpoints
5. `backend/app/routers/project_health.py` - Add missing endpoints
6. `backend/app/routers/tax_exposure.py` - Add missing endpoints
7. `backend/app/routers/dpdp.py` - Add missing endpoints
8. `backend/app/routers/rera_tools.py` - Add missing endpoints
9. `backend/app/routers/cost_control.py` - Add missing endpoints
