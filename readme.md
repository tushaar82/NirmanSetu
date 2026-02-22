**Consolidated Project Documentation**  
**Product:** NirmanSetu Portal  
**Type:** PRD (Product Requirements Document) + Technical Specification  
**Format:** Web-First SaaS for Indian Construction Compliance  

---

# 1. PROJECT OVERVIEW

## 1.1 Vision
Build India's definitive **browser-native compliance command center** for real estate developers and construction contractors. A zero-installation, zero-API-dependency platform that transforms regulatory chaos (RERA, CLRA, BOCW, GST) into streamlined document generation and team collaboration.

## 1.2 Core Value Proposition
**"The Compliance OS for Indian Real Estate"**
- **Zero Installation:** Browser-only access eliminates IT overhead
- **Zero API Risk:** No dependencies on flaky government portals or third-party services
- **Compliance-First:** Built specifically for Indian regulations (RERA 2016, CLRA 1970, BOCW 1996)
- **Collaborative:** Multi-user workflows with approval chains and audit trails

## 1.3 Success Criteria
- **Adoption:** 100+ companies within 12 months of launch
- **Efficiency:** Reduce compliance documentation time by 75%
- **Retention:** <5% monthly churn (compliance software is sticky)
- **Compliance:** 100% of users file RERA returns on time (penalty avoidance)

---

# 2. SCOPE DEFINITION

## 2.1 In-Scope
| Module | Features |
|--------|----------|
| **RERA Studio** | QPR generation, escrow tracking, project registration forms, document vault |
| **Labour Compliance** | Form V/XV/XVI generation, muster roll management, wage calculation, contractor database |
| **Financial Hub** | GST invoice generation, TDS tracking, project ledger, payment logs |
| **Collaboration** | Multi-user access, approval workflows, comments/annotations, version control |
| **Export Engine** | PDF generation, Excel/CSV export, bulk ZIP downloads, print optimization |

## 2.2 Out-of-Scope (Explicitly Excluded)
- **Mobile Apps:** No iOS/Android native apps (responsive web only)
- **External APIs:** No integration with RERA portals, EPFO, GSTN, or banks
- **Auto-Filing:** No automated submission to government portals (manual export only)
- **Payment Gateways:** No in-app payments (manual bank transfer/UPI verification)
- **Offline Mode:** No offline functionality (cloud-only, browser cache for forms only)
- **SMS/Email APIs:** No transactional SMS or email automation (in-app notifications only)

---

# 3. USER PERSONAS & JOURNEYS

## 3.1 Primary Personas

**Persona A: The Compliance Officer (Priya, 42)**
- **Role:** Legal/compliance head at mid-size developer (10-15 projects)
- **Pain Points:** Chasing site teams for photos, manually formatting RERA forms, version chaos with Excel files
- **Goals:** Zero penalties, audit-ready documentation, visibility across all projects
- **Tech Profile:** Laptop user, Chrome browser, intermediate computer skills, prefers Hindi interface option

**Persona B: The Accounts Manager (Rajesh, 35)**
- **Role:** CA managing accounts for 3-4 contractors
- **Pain Points:** Calculating PF/ESI for 200+ workers, generating Form XVI manually, tracking contractor TDS
- **Goals:** Accurate wage registers, GST compliance, easy auditor handover
- **Tech Profile:** Excel power user, desktop browser, needs bulk operations

**Persona C: The Site Coordinator (Amit, 28)**
- **Role:** Site supervisor at remote construction location
- **Pain Points:** Limited to basic data entry, needs to upload photos from site office computer
- **Goals:** Quick attendance entry, photo documentation, progress updates
- **Tech Profile:** Tablet/laptop at site office, intermittent connectivity (uploads when available)

## 3.2 User Journey Maps

**Journey 1: Quarterly RERA Filing**
```
Week 1: Data Collection
├─ Login → Dashboard alert "QPR Due in 10 days"
├─ Navigate to Project → RERA Module
├─ Upload progress photos (drag-drop)
├─ Enter construction metrics (% complete)
└─ Enter financial data (escrow balance)

Week 2: Review & Approval
├─ Auto-generated Form III preview
├─ System validation: "Missing parking area photos"
├─ Upload additional evidence
├─ Submit for approval → Notification to Admin
└─ Admin approves → Status: "Ready for Export"

Week 3: Filing
├─ Download compliance package (ZIP)
├─ Manual upload to MahaRERA portal
└─ Record acknowledgment number in system
```

**Journey 2: Monthly Labour Compliance**
```
Day 1: Attendance
├─ Receive WhatsApp from sites
├─ Bulk entry via Excel-like grid interface
└─ Auto-save to cloud

Day 2: Processing
├─ Click "Calculate Wages" (server-side)
├─ Review PF/ESI/PT calculations
└─ Generate payslips (batch PDF)

Day 3: Documentation
├─ Generate Form XV (Muster Roll)
├─ Generate Form XVI (Wage Register)
├─ Print to physical register
└─ Export Excel for CA records
```

---

# 4. FUNCTIONAL REQUIREMENTS

## 4.1 Authentication & Access Control

**REQ-AUTH-01:** Multi-tenant login with email/password (bcrypt + salt)
**REQ-AUTH-02:** Optional TOTP 2FA (Google Authenticator compatible)
**REQ-AUTH-03:** Session timeout: 30 minutes idle, 8 hours absolute
**REQ-AUTH-04:** Role-based access control (RBAC) with 6 roles: Super Admin, Company Admin, Compliance Officer, Accountant, Site Manager, Viewer
**REQ-AUTH-05:** Row-level security (RLS) ensuring data isolation between tenants
**REQ-AUTH-06:** Subdomain routing: `company.nirmansetu.in`

## 4.2 RERA Compliance Module

**REQ-RERA-01:** Project master data management (promoter details, architect, land title)
**REQ-RERA-02:** Form A/B generation (project registration) with PDF export
**REQ-RERA-03:** Quarterly Progress Report (QPR) wizard:
- Construction progress slider (0-100%)
- Photo evidence upload (max 10MB, JPG/PNG)
- Financial summary entry (expenditure, escrow balance)
- Auto-calculation: 70% escrow compliance check
**REQ-RERA-04:** Form III generation with embedded photos and financial tables
**REQ-RERA-05:** Escrow tracker with visual dashboard (compliant vs. actual)
**REQ-RERA-06:** Compliance calendar with deadline alerts (15/7/3/1 day warnings)
**REQ-RERA-07:** Document version control for iterative submissions

## 4.3 Labour Compliance Module

**REQ-LAB-01:** Contractor database with license tracking and expiry alerts (90/60/30 days)
**REQ-LAB-02:** Worker master database with photo, Aadhaar (masked), bank details
**REQ-LAB-03:** Bulk worker import via CSV template
**REQ-LAB-04:** Daily attendance grid (Excel-like web interface) with:
- Present/Absent/Half-day/OT marking
- Auto-calculation of monthly summaries
**REQ-LAB-05:** Form V generation (Undertaking) with pre-filled contractor details
**REQ-LAB-06:** Form XV (Muster Roll) monthly generation with:
- Worker list with days worked
- OT hours calculation
- Leave balance tracking
**REQ-LAB-07:** Form XVI (Wage Register) with auto-calculation:
- Basic, DA, HRA components
- PF (12%), ESI (0.75%), PT (state-specific) deductions
- Net pay calculation
- State-wise minimum wage validation (built-in database)
**REQ-LAB-08:** Payslip generation (individual PDF + batch ZIP)
**REQ-LAB-09:** BOCW cess calculator (1% of construction cost)

## 4.4 Financial Module

**REQ-FIN-01:** Project ledger with double-entry bookkeeping
**REQ-FIN-02:** GST invoice generation:
- CGST/SGST (intra-state) or IGST (inter-state) auto-calculation
- HSN code database (1000+ codes, annually updated)
- RCM (Reverse Charge Mechanism) alerts
**REQ-FIN-03:** TDS tracking:
- Section 194C (Contractor): 1% on >₹30,000
- Section 194J (Professional): 10%
- Quarterly return preparation (24Q, 26Q)
**REQ-FIN-04:** Payment tracking (cash/bank/UPI) with voucher generation
**REQ-FIN-05:** GSTR-3B summary export (Excel for manual upload)
**REQ-FIN-06:** Cost-to-complete analysis and cash flow projections

## 4.5 Document Management

**REQ-DOC-01:** Folder structure: Project-based with RERA, Labour, Photos, Accounting subfolders
**REQ-DOC-02:** File upload: Drag-drop, max 50MB per file, allowed types: PDF, JPG, PNG, XLS, XLSX, CSV
**REQ-DOC-03:** Version control: Automatic versioning (v1, v2, v3) with timestamp and user attribution
**REQ-DOC-04:** Bulk operations: Multi-select download as ZIP, bulk delete (soft delete with 30-day recovery)
**REQ-DOC-05:** Preview: In-browser PDF viewer, image thumbnail gallery
**REQ-DOC-06:** Audit trail: Immutable logs of view/download/delete operations

## 4.6 Collaboration & Workflow

**REQ-COL-01:** Approval workflow engine:
- Draft → Pending Review → Approved → Locked
- Configurable approvers per document type
**REQ-COL-02:** In-app notification system (bell icon, browser push optional)
**REQ-COL-03:** Comments/annotations on PDF documents (sticky notes)
**REQ-COL-04:** Activity dashboard: Recent actions by team members
**REQ-COL-05:** Role-based dashboard customization

## 4.7 Export & Reporting

**REQ-EXP-01:** PDF generation: High-fidelity print-ready documents (Puppeteer/HTML-to-PDF)
**REQ-EXP-02:** Excel generation: Formatted spreadsheets with formulas (ExcelJS)
**REQ-EXP-03:** CSV export: Raw data dumps for analysis
**REQ-EXP-04:** Bulk compliance package: ZIP containing all forms for a project/quarter
**REQ-EXP-05:** Print optimization: CSS print styles for physical register maintenance

---

# 5. TECHNICAL ARCHITECTURE

## 5.1 System Diagram

```
┌─────────────────────────────────────────┐
│           CLIENT LAYER                 │
│  Modern Browser (Chrome/Firefox/Edge)  │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐ │
│  │  React  │ │  State  │ │  PDF     │ │
│  │   App   │ │  Mgmt   │ │  Viewer  │ │
│  └────┬────┘ └────┬────┘ └────┬─────┘ │
└───────┼──────────┼──────────┼─────────┘
        │          │          │
        └──────────┴──────────┘
                   │
        ┌──────────▼──────────┐
        │   AWS WAF / Nginx   │  (DDoS, Rate Limiting)
        └──────────┬──────────┘
                   │
        ┌──────────▼──────────┐
        │  Next.js App Server │  (Node.js 20, ECS Fargate)
        │  ┌───────────────┐  │
        │  │  API Routes   │  │
        │  │  SSR/SSG      │  │
        │  └───────────────┘  │
        └──────────┬──────────┘
                   │
        ┌──────────┴──────────┐
        │   Backend Services  │
        ├─────────────────────┤
        │  • PDF Worker       │  (Celery + Puppeteer)
        │  • Excel Generator  │  (Python/ExcelJS)
        │  • Queue Manager    │  (BullMQ/Redis)
        └──────────┬──────────┘
                   │
        ┌──────────┴──────────┐
        │    Data Layer       │
        ├─────────────────────┤
        │  PostgreSQL 15      │  (Multi-tenant, RLS)
        │  Redis Cluster      │  (Session, Cache, Queue)
        │  MinIO/S3           │  (Encrypted file storage)
        └─────────────────────┘
```

## 5.2 Technology Stack

**Frontend**
- **Framework:** Next.js 14 (App Router, React Server Components)
- **Language:** TypeScript (strict mode)
- **Styling:** TailwindCSS + HeadlessUI (accessible components)
- **State Management:** React Query (server state), Zustand (client state)
- **Forms:** React Hook Form + Zod (validation)
- **Tables:** TanStack Table (virtualized for large datasets)
- **Charts:** Recharts (financial dashboards)
- **PDF:** React-PDF (preview), PDF-lib (manipulation)

**Backend**
- **Runtime:** Node.js 20 LTS
- **Framework:** Next.js API Routes / Express.js
- **Database:** PostgreSQL 15 with Row-Level Security
- **Cache:** Redis 7 (sessions, query cache, rate limiting)
- **Queue:** BullMQ (Redis-based) for background jobs
- **File Storage:** MinIO (S3-compatible, self-hosted) or AWS S3 with SSE
- **PDF Generation:** Puppeteer (Chromium headless) in isolated workers
- **Excel:** ExcelJS (Node.js native)
- **Auth:** NextAuth.js (credentials provider) + custom JWT

**Infrastructure**
- **Cloud:** AWS Mumbai (ap-south-1) - data sovereignty
- **Compute:** ECS Fargate (serverless containers) or EKS
- **Database:** RDS PostgreSQL (Multi-AZ) or Aurora PostgreSQL
- **Load Balancer:** Application Load Balancer with SSL termination
- **CDN:** CloudFront (static assets)
- **Monitoring:** Datadog or CloudWatch
- **CI/CD:** GitHub Actions → AWS CodeDeploy

## 5.3 Data Model (Simplified)

```sql
-- Tenants (Companies)
CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    subdomain VARCHAR(100) UNIQUE,
    subscription_tier VARCHAR(50),
    created_at TIMESTAMP
);

-- Users (RLS enforced)
CREATE TABLE users (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    email VARCHAR(255),
    role VARCHAR(50), -- super_admin, admin, compliance_officer, etc.
    password_hash VARCHAR(255),
    mfa_secret VARCHAR(255),
    created_at TIMESTAMP
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    name VARCHAR(255),
    rera_number VARCHAR(100),
    location VARCHAR(255),
    start_date DATE,
    estimated_completion DATE,
    status VARCHAR(50)
);

-- Workers (Labour)
CREATE TABLE workers (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    project_id UUID REFERENCES projects(id),
    name VARCHAR(255),
    aadhaar_masked VARCHAR(4), -- Last 4 digits only
    photo_url VARCHAR(500),
    bank_account VARCHAR(100),
    pf_number VARCHAR(100),
    esi_number VARCHAR(100),
    skill_category VARCHAR(100),
    daily_wage DECIMAL(10,2)
);

-- Attendance
CREATE TABLE attendance (
    id UUID PRIMARY KEY,
    worker_id UUID REFERENCES workers(id),
    date DATE,
    status VARCHAR(20), -- present, absent, half_day, overtime
    hours_ot INTEGER,
    created_by UUID REFERENCES users(id)
);

-- Compliance Documents
CREATE TABLE compliance_docs (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    project_id UUID REFERENCES projects(id),
    doc_type VARCHAR(50), -- rera_qpr, form_v, form_xv, etc.
    quarter VARCHAR(10),
    year INTEGER,
    status VARCHAR(20), -- draft, pending, approved, filed
    file_url VARCHAR(500),
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id)
);
```

## 5.4 Security Architecture

**Authentication**
- Bcrypt password hashing (cost factor 12)
- JWT tokens: Access token (15 min), Refresh token (7 days)
- HttpOnly, Secure, SameSite=Strict cookies
- TOTP for MFA (time-based, no SMS dependency)

**Authorization**
- PostgreSQL RLS policies: `CREATE POLICY tenant_isolation ON workers USING (tenant_id = current_setting('app.current_tenant')::UUID);`
- Middleware role checks for API routes

**Data Protection**
- Encryption at rest: AES-256 (RDS encryption, S3 SSE)
- Encryption in transit: TLS 1.3 minimum
- PII handling: Aadhaar masked (last 4), PAN encrypted, Bank details encrypted
- Backup encryption: GPG asymmetric encryption for offsite backups

**Application Security**
- CSP headers: `default-src 'self'; script-src 'self' 'unsafe-inline'`
- Rate limiting: 100 requests/minute per IP, 10 login attempts per 5 minutes
- Input validation: Zod schemas for all API inputs
- SQL injection prevention: Parameterized queries (Prisma ORM)
- XSS protection: React escaping + DOMPurify for user content

---

# 6. UI/UX SPECIFICATIONS

## 6.1 Design System

**Layout**
- **Sidebar Navigation:** Collapsible, icon + text, role-based menu items
- **Top Bar:** Search global, notifications bell, user profile, company switcher
- **Main Content:** Card-based layout, generous white space, print-friendly zones
- **Responsive:** Desktop-first (1280px+), tablet-adaptive (768px), mobile-minimal (emergency access only)

**Color Palette**
- **Primary:** #1E40AF (Blue 800) - Trust, professionalism
- **Secondary:** #F59E0B (Amber 500) - Warnings, alerts
- **Success:** #10B981 (Emerald 500) - Compliant, approved
- **Danger:** #EF4444 (Red 500) - Errors, overdue
- **Neutral:** #F3F4F6 (Gray 100) - Backgrounds, borders

**Typography**
- **Font:** Inter (Latin) + Noto Sans Devanagari (Hindi)
- **Scale:** 12px (labels), 14px (body), 16px (inputs), 20px (headings), 24px (titles)

**Components**
- **Forms:** Floating labels, inline validation, auto-save indicators
- **Tables:** Sortable, filterable, pagination (25/50/100 rows), sticky headers
- **Buttons:** Primary (solid), Secondary (outline), Danger (red), Ghost (text)
- **Modals:** Confirmation dialogs, form wizards, document preview
- **Alerts:** Toast notifications (top-right), Banner alerts (critical), Inline validation

## 6.2 Key Screens

**Dashboard**
- Compliance calendar widget (upcoming deadlines)
- Risk summary cards (Red/Amber/Green project status)
- Quick actions: "Generate QPR", "Add Attendance", "Upload Photo"
- Recent activity feed

**RERA Studio**
- Project list view with compliance status indicators
- QPR Wizard: Stepper interface (Project Details → Photos → Financial → Review → Export)
- Document vault: Folder tree view, grid view for photos
- Escrow tracker: Progress bar visualization

**Labour Center**
- Attendance grid: Excel-like interface with cells for each worker/day
- Worker profile: Modal with photo, documents, history
- Form generator: Side-by-side preview (form left, PDF preview right)
- Bulk operations toolbar: Import CSV, Export All, Print Batch

**Document Viewer**
- PDF.js integration with zoom, page navigation, download
- Annotation layer: Comments pinned to coordinates
- Version selector: Dropdown to view previous versions
- Approval actions: Approve/Reject buttons with comment modal

---

# 7. COMPLIANCE & REGULATORY REQUIREMENTS

## 7.1 Data Localization
- **Requirement:** All data stored in AWS Mumbai (ap-south-1) region
- **Backup:** Cross-region replication to AWS Hyderabad (ap-south-2) only, no international transfer
- **RERA Compliance:** Progress photos and financial data must remain within India per state RERA guidelines

## 7.2 Privacy & Consent
- **Aadhaar:** Voluntary collection, masked storage, explicit consent checkbox during worker registration
- **Right to Access:** User can export all company data in standard formats (SQL, Excel, CSV) within 30 days request
- **Right to Erasure:** Soft delete with 90-day retention (hard delete post legal hold clearance)

## 7.3 Audit Requirements
- **Immutable Logs:** All document views,

I'll expand the documentation with critical technical and operational details required for production deployment.

---

## 11. DATABASE SCHEMA & DATA MODEL

### 11.1 Core Entity Relationship Diagram

```sql
-- Multi-tenancy Core
companies (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  registration_number VARCHAR(50), -- CIN/LLPIN
  rera_registration VARCHAR(50),
  address JSONB,
  created_at TIMESTAMP,
  subscription_tier VARCHAR(20),
  storage_quota_gb INTEGER
);

users (
  id UUID PRIMARY KEY,
  company_id UUID REFERENCES companies(id),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  role VARCHAR(20), -- super_admin, company_admin, compliance_officer, accountant, site_manager, viewer
  phone VARCHAR(15),
  is_active BOOLEAN,
  last_login TIMESTAMP,
  created_at TIMESTAMP
);

-- Project Management
projects (
  id UUID PRIMARY KEY,
  company_id UUID REFERENCES companies(id),
  rera_project_id VARCHAR(100),
  name VARCHAR(255),
  location JSONB, -- {address, city, state, pincode, latitude, longitude}
  project_type VARCHAR(50), -- residential, commercial, mixed
  start_date DATE,
  expected_completion DATE,
  total_units INTEGER,
  total_area_sqft DECIMAL,
  status VARCHAR(20), -- active, completed, on_hold
  escrow_account_details JSONB,
  created_by UUID REFERENCES users(id)
);

-- RERA Compliance
rera_filings (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  quarter VARCHAR(10), -- Q1-2025, Q2-2025, etc.
  form_type VARCHAR(50), -- QPR, Extension, Amendment
  construction_progress_percent DECIMAL(5,2),
  financial_progress_percent DECIMAL(5,2),
  escrow_utilization_percent DECIMAL(5,2),
  units_sold INTEGER,
  area_sold_sqft DECIMAL,
  revenue_realized_inr DECIMAL(15,2),
  compliance_status VARCHAR(20), -- compliant, non_compliant, pending
  generated_pdf_path VARCHAR(500),
  filed_date DATE,
  acknowledgment_number VARCHAR(100),
  created_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMP
);

rera_photos (
  id UUID PRIMARY KEY,
  filing_id UUID REFERENCES rera_filings(id),
  photo_type VARCHAR(50), -- overall_progress, specific_floor, amenities
  file_path VARCHAR(500),
  uploaded_at TIMESTAMP,
  metadata JSONB -- {gps_coords, timestamp, device_info}
);

-- Labour Compliance (CLRA/BOCW)
contractors (
  id UUID PRIMARY KEY,
  company_id UUID REFERENCES companies(id),
  name VARCHAR(255),
  license_number VARCHAR(100),
  license_valid_from DATE,
  license_valid_to DATE,
  license_authority VARCHAR(100),
  contact_details JSONB,
  pf_code VARCHAR(50),
  esi_code VARCHAR(50),
  status VARCHAR(20) -- active, expired, suspended
);

workers (
  id UUID PRIMARY KEY,
  contractor_id UUID REFERENCES contractors(id),
  project_id UUID REFERENCES projects(id),
  name VARCHAR(255),
  father_name VARCHAR(255),
  date_of_birth DATE,
  gender VARCHAR(10),
  category VARCHAR(20), -- skilled, semi_skilled, unskilled
  designation VARCHAR(50),
  aadhaar_mask VARCHAR(4), -- Last 4 digits only
  pan VARCHAR(10),
  bank_account JSONB, -- {account_number, ifsc, bank_name}
  date_of_joining DATE,
  status VARCHAR(20), -- active, resigned, terminated
  bocw_registration VARCHAR(50)
);

attendance_records (
  id UUID PRIMARY KEY,
  worker_id UUID REFERENCES workers(id),
  date DATE,
  status VARCHAR(10), -- present, absent, half_day, leave
  hours_worked DECIMAL(4,2),
  overtime_hours DECIMAL(4,2),
  site_id UUID,
  marked_by UUID REFERENCES users(id),
  created_at TIMESTAMP
);

wage_calculations (
  id UUID PRIMARY KEY,
  worker_id UUID REFERENCES workers(id),
  month_year VARCHAR(10), -- MM-YYYY
  days_worked INTEGER,
  basic_wage DECIMAL(10,2),
  dearness_allowance DECIMAL(10,2),
  house_rent_allowance DECIMAL(10,2),
  overtime_amount DECIMAL(10,2),
  total_earnings DECIMAL(10,2),
  pf_deduction DECIMAL(10,2),
  esi_deduction DECIMAL(10,2),
  professional_tax DECIMAL(10,2),
  advance_deduction DECIMAL(10,2),
  total_deductions DECIMAL(10,2),
  net_payable DECIMAL(10,2),
  payment_status VARCHAR(20), -- pending, paid
  generated_payslip_path VARCHAR(500)
);

-- Document Management
documents (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  document_type VARCHAR(50), -- rera_form, labour_form, contract, invoice
  title VARCHAR(255),
  file_path VARCHAR(500),
  file_size_bytes INTEGER,
  mime_type VARCHAR(50),
  version INTEGER DEFAULT 1,
  status VARCHAR(20), -- draft, pending_approval, approved, rejected
  uploaded_by UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

document_approvals (
  id UUID PRIMARY KEY,
  document_id UUID REFERENCES documents(id),
  approver_id UUID REFERENCES users(id),
  action VARCHAR(20), -- approved, rejected
  comments TEXT,
  created_at TIMESTAMP
);

-- Audit & Compliance Logging
audit_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  company_id UUID REFERENCES companies(id),
  action VARCHAR(50), -- login, document_generated, data_exported, approval_given
  entity_type VARCHAR(50), -- project, worker, document
  entity_id UUID,
  ip_address INET,
  user_agent TEXT,
  timestamp TIMESTAMP,
  metadata JSONB
);

-- Form Templates (for generation)
form_templates (
  id UUID PRIMARY KEY,
  form_code VARCHAR(20), -- FORM_V, FORM_XV, FORM_XVI, FORM_III
  form_name VARCHAR(100),
  jurisdiction VARCHAR(50), -- central, maharashtra, delhi, etc.
  template_html TEXT, -- HTML template with placeholders
  version INTEGER,
  effective_from DATE,
  effective_to DATE
);
```

### 11.2 Data Retention & Archival Policy

**Active Projects:**
- All data retained indefinitely while project status = 'active'
- Daily automated backups to secondary storage

**Completed Projects:**
- After project completion date + 5 years (statutory requirement under RERA):
  - Compress all documents to cold storage (Glacier/MinIO cold tier)
  - Retain only metadata and compliance summaries in hot database
  - Archived data restorable within 48 hours request

**Deleted Data:**
- Soft delete for 90 days (recoverable by admin)
- Hard delete after 90 days (except audit_logs retained for 7 years per IT Act)
- Worker PII anonymized for analytics retention

---

## 12. UI/UX SPECIFICATIONS

### 12.1 Design System

**Color Palette:**
- **Primary:** `#1E40AF` (Royal Blue - Trust, Professionalism)
- **Secondary:** `#059669` (Emerald Green - Compliance, Success)
- **Warning:** `#D97706` (Amber - Alerts, Due Dates)
- **Danger:** `#DC2626` (Red - Penalties, Overdue)
- **Neutral:** `#F3F4F6` (Backgrounds), `#1F2937` (Text)

**Typography:**
- **Font Family:** Inter (Google Fonts) - High readability for data-heavy tables
- **Headings:** 24px/20px/18px/16px (H1-H4)
- **Body:** 14px, line-height 1.5
- **Data:** Monospace (JetBrains Mono) for financial figures and IDs

**Component Library:**
- **Tables:** TanStack Table with virtualization (handle 10,000+ worker records)
- **Forms:** React Hook Form with Zod validation
- **Date Pickers:** React-Datepicker with Indian fiscal year support (April-March)
- **File Upload:** React-Dropzone with progress bars
- **Modals:** HeadlessUI Dialog for confirmations
- **Toast Notifications:** Sonner for success/error messages

### 12.2 Key Interface Screens

**Screen 1: Compliance Dashboard**
```
┌─────────────────────────────────────────────────────────────┐
│  NirmanSetu Portal                              [User] [🔔] │
├─────────────────────────────────────────────────────────────┤
│  DASHBOARD                                    [+ New Project]│
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ ⚠️ 3 Due     │  │ ✅ 12 Compliant│  │ 🚨 1 Overdue │      │
│  │ This Week    │  │ This Month   │  │ Penalty Risk │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  Compliance Calendar (Next 30 Days)                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ Mar 15 │ Project Sunrise │ QPR Filing Due          │    │
│  │ Mar 18 │ Metro Towers    │ CLRA License Renewal    │    │
│  │ Mar 22 │ Green Valley    │ Form V Generation       │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  Recent Activity                                             │
│  • Form XVI generated for Metro Towers (2 hours ago)        │
│  • Document approved: QPR_Q1_Sunrise.pdf (5 hours ago)      │
└─────────────────────────────────────────────────────────────┘
```

**Screen 2: Worker Management (Data Grid)**
```
┌─────────────────────────────────────────────────────────────┐
│  Workers > Project Sunrise                    [+ Add Worker]│
├─────────────────────────────────────────────────────────────┤
│  [Search] [Filter: All Categories] [Export Excel] [Print]   │
├─────────────────────────────────────────────────────────────┤
│  ID    │ Name          │ Category │ Daily Wage │ Status    │
├────────┼───────────────┼──────────┼────────────┼───────────┤
│ W001   │ Rajesh Kumar  │ Skilled  │ ₹850       │ Active    │
│ W002   │ Sunil Sharma  │ Unskilled│ ₹600       │ Active    │
│ W003   │ Anil Patel    │ Skilled  │ ₹900       │ On Leave  │
└────────┴───────────────┴──────────┴────────────┴───────────┘
│  Page 1 of 23    [Prev] [1] [2] ... [23] [Next]             │
└─────────────────────────────────────────────────────────────┘
```

**Screen 3: Form Generator Interface**
```
┌─────────────────────────────────────────────────────────────┐
│  Generate Form V (Undertaking)                              │
├─────────────────────────────────────────────────────────────┤
│  Step 1: Select Contractor                                  │
│  [Dropdown: Electrical Solutions Pvt Ltd ▼]                 │
│                                                              │
│  Step 2: Work Details                                       │
│  Nature of Work: [Electrical Installation       ]           │
│  Location:       [Tower A, Floors 1-5           ]           │
│  Duration:       [From: 01-03-2025] [To: 30-06-2025]        │
│                                                              │
│  Step 3: Principal Employer Details (Auto-filled)           │
│  Company: ABC Developers Ltd                                │
│  Address: 123, Business Park, Pune                          │
│                                                              │
│  [Preview PDF]          [Generate & Download]               │
└─────────────────────────────────────────────────────────────┘
```

### 12.3 Responsive Breakpoints

- **Desktop (Primary):** 1440px+ - Full sidebar navigation, multi-column layouts
- **Laptop:** 1024px-1439px - Collapsed sidebar, optimized tables
- **Tablet:** 768px-1023px - Card-based layouts, touch-optimized buttons (min 44px)
- **Mobile (Emergency Access):** <768px - Stacked layouts, critical functions only (view alerts, approve documents), no data entry recommended

---

## 13. BACKUP & DISASTER RECOVERY

### 13.1 Backup Strategy

**Tier 1: Real-time Protection**
- PostgreSQL streaming replication to standby instance (different AZ)
- Point-in-time recovery (PITR) enabled (7-day retention)
- Synchronous replication for critical transactions (audit logs)

**Tier 2: Daily Snapshots**
- Automated daily DB snapshots at 02:00 IST (low traffic)
- File storage (S3/MinIO) versioning enabled
- Retention: 30 days daily snapshots

**Tier 3: Weekly Archives**
- Weekly full database dumps to cold storage
- Compressed and encrypted (GPG)
- Retention: 7 years (regulatory requirement)
- Stored in geographically separate location (Hyderabad if primary is Mumbai)

### 13.2 Disaster Recovery Plan

**RPO (Recovery Point Objective):** 5 minutes (streaming replication)
**RTO (Recovery Time Objective):** 30 minutes

**Failover Process:**
1. Automated health checks every 30 seconds
2. On primary failure: DNS failover to standby (Route 53 health checks)
3. Manual promotion of read-replica to primary (< 5 minutes)
4. Data consistency verification using checksums
5. User notification via in-app banner (stored in localStorage for immediate display on reconnect)

**Data Corruption Scenario:**
- Immediate halt of all write operations
- Restore from last known good snapshot (point-in-time)
- Replay transaction logs up to corruption point
- Audit trail review to identify affected records

---

## 14. REGULATORY COMPLIANCE MATRIX (Detailed)

### 14.1 RERA Compliance Features

| Requirement | Form/Section | NirmanSetu Feature | Validation |
|-------------|--------------|-------------------|------------|
| **Project Registration** | Form A | Wizard with field validation | CIN verification format, PAN format checks |
| **Quarterly Updates** | Form III | Auto-calculation of % completion | Photo count validation (min 10 per quarter) |
| **Escrow Management** | Section 4 | Visual 70% compliance meter | Alerts if <70% maintained for >7 days |
| **Extension Requests** | Section 6 | Template generation with justification | Force majeure clause suggestions |
| **Agent Registration** | Form G | Agent detail management | RERA agent ID format validation |
| **Completion Certificate** | Form I | Document checklist | Mandatory field validation |

### 14.2 CLRA Compliance Features

| Form | Purpose | Auto-Generation | Data Source |
|------|---------|----------------|-------------|
| **Form V** | Undertaking by Principal Employer | Yes - PDF | Contractor master + Work order details |
| **Form VI** | Half-yearly Return | Yes - Excel | Aggregated attendance + wage data |
| **Form XIII** | Register of Contractors | Yes - PDF | Contractor database |
| **Form XIV** | Register of Workmen | Yes - PDF | Worker master data |
| **Form XV** | Muster Roll | Yes - PDF/Print | Daily attendance aggregation |
| **Form XVI** | Wage Register | Yes - PDF/Excel | Wage calculation engine |

**Compliance Logic:**
- **Minimum Wage Enforcement:** Built-in state-wise minimum wage database (updated quarterly via manual CSV import)
- **OT Calculation:** Auto-calc 2x wages for hours >8/day or >48/week
- **Child Labour Check:** Date of birth validation blocks <18 age workers in hazardous processes

### 14.3 BOCW Compliance Features

- **Cess Calculation:** 1% of construction cost (manual entry) auto-calculated per worker
- **Beneficiary Registration:** Form for worker enrollment with BOCW board
- **Safety Training Log:** 24-hour mandatory training tracking
- **Accident Reporting:** Form for notification of accidents to authorities within 48 hours

---

## 15. DATA MIGRATION STRATEGY

### 15.1 Legacy Data Import

**Supported Import Formats:**
- **Excel/CSV:** Standard templates provided for bulk upload
  - Worker Master Template (Columns: Name, Father Name, DOB, Category, Wage, etc.)
  - Attendance Template (Worker ID, Date, Status, Hours)
  - Project Master Template
  
- **Tally Integration:** XML export from Tally → Map chart of accounts → Import as JSON
- **PDF Scanning:** OCR for old paper records (manual verification required)

**Migration Process:**
1. **Template Validation:** Client fills Excel → Upload → System validates formats/duplicate checks
2. **Preview Mode:** Shows first 10 rows for verification before bulk import
3. **Error Handling:** Invalid rows exported to error.csv with reason (e.g., "Invalid Aadhaar format")
4. **Staging:** Data imported to staging tables → Admin approval → Production push
5. **Rollback:** 7-day window to revert migration if issues found

### 15.2 Parallel Run Strategy

**Month 1-2: Parallel Operations**
- Continue manual/paper records alongside NirmanSetu
- Daily reconciliation reports comparing system vs. manual totals
- Discrepancy tracking and resolution

**Month 3: Cutover**
- Stop manual registers (except statutory physical books as backup)
- NirmanSetu becomes system of record
- Weekly audit reports to ensure compliance maintained

---

## 16. TESTING STRATEGY

### 16.1 Compliance Testing

**Regulatory Accuracy Testing:**
- **Quarterly Audit:** CA/Legal expert reviews generated forms for 5 random projects
- **State Variations:** Test forms for Maharashtra, Delhi, Karnataka, UP (different RERA rules)
- **Edge Cases:**
  - Worker with 31 days attendance (invalid - max 31 but check OT limits)
  - Escrow exactly at 69.9% (should trigger alert)
  - Contractor license expiring on Sunday (alert on Friday)

### 16.2 Load Testing

**Simulated Scenarios:**
- **Large Contractor:** 5,000 workers, daily attendance entry → Target: <3s page load
- **Bulk PDF Generation:** 500 payslips simultaneously → Background job queue
- **Concurrent Users:** 50 users on same project → Row-level locking validation

### 16.3 Security Testing

- **Penetration Testing:** Quarterly by third-party
- **SQL Injection:** Automated testing on all form inputs
- **XSS:** Content Security Policy validation
- **Data Isolation:** Verify Tenant A cannot access Tenant B data (automated test suite)

---

## 17. MAINTENANCE & SUPPORT

### 17.1 Update Management

**Zero-Downtime Deployments:**
- Blue-green deployment strategy
- Database migrations backward compatible (expand-contract pattern)
- Feature flags for gradual rollout

**Compliance Updates:**
- **Form Template Updates:** When RERA changes forms, new template uploaded within 48 hours
- **Tax Rate Updates:** Annual update for PF/ESI/PT rates (notification 30 days before effective date)
- **Holiday Calendar:** State-specific holiday updates for attendance calculations

### 17.2 Support Structure

**Level 1: Documentation & Chat**
- Comprehensive knowledge base (Hindi + English)
- In-app contextual help (? icons on each field)
- Business hours chat support (9 AM - 6 PM IST)

**Level 2: Technical Support**
- Email support with 24-hour SLA
- Remote screen sharing (TeamViewer/AnyDesk) for troubleshooting
- Data correction requests (verified by admin)

**Level 3: Compliance Consultation**
- CA-on-call for Enterprise customers
- Quarterly compliance health check reports
- Regulatory update webinars

---

## 18. APPENDICES

### Appendix A: Glossary

| Term | Definition |
|------|------------|
| **BOCW** | Building and Other Construction Workers Act, 1996 |
| **CLRA** | Contract Labour (Regulation and Abolition) Act, 1970 |
| **ESI** | Employee's State Insurance (0.75% employer contribution) |
| **Form V** | Undertaking by Principal Employer before employing contract labour |
| **Form XVI** | Wage Register showing earnings and deductions |
| **Muster Roll** | Daily attendance record of workers |
| **PF** | Provident Fund (12% employer + 12% employee) |
| **QPR** | Quarterly Progress Report required under RERA |
| **RERA** | Real Estate (Regulation and Development) Act, 2016 |
| **TDS** | Tax Deducted at Source |

### Appendix B: Compliance Calendar Template

**Monthly Activities:**
- 1st: Generate previous month's Form XVI (Wage Register)
- 5th: Deposit PF/ESI contributions (if applicable)
- 7th: File Form V for new contractor engagements
- 10th: Review contractor license expiry dates

**Quarterly Activities:**
- 1st of Quarter: Prepare RERA QPR draft
- 15th of Quarter: Finalize and file QPR
- Last day: BOCW cess calculation review

**Annual Activities:**
- January: CLRA license renewal applications
- March: Financial year-end compliance audit
- April: Update minimum wage rates in system

### Appendix C: Data Export Specifications

**Excel Export Format (Form XVI):**
- Sheet 1: Summary (Totals)
- Sheet 2: Individual Worker Details (Name, Days, Wages, Deductions)
- Sheet 3: Bank Transfer List (Account details for bulk payment upload)

**PDF Export Specifications:**
- A4 size, portrait orientation
- Header: Company name, Project name, Form title
- Footer: Page numbers, generation timestamp, document ID
- Digital signature placeholder at bottom right

---

## 19. DOCUMENT CONTROL & SIGN-OFFS

**Final Review Checklist:**
- [ ] Legal: All form templates verified against current acts
- [ ] Security: Penetration test passed (< 2 medium severity issues)
- [ ] Compliance: CA sign-off on wage calculation logic
- [ ] Performance: Load testing completed (500 concurrent users)
- [ ] Data Privacy: Aadhaar masking implementation verified
- [ ] Disaster Recovery: Failover tested successfully

**Approval Authority:**
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Owner | | | |
| CTO | | | |
| Legal Advisor | | | |
| CA Consultant | | | |

**Distribution List:**
- Development Team
- QA Team
- Legal Department
- Customer Success Team
- Selected Beta Customers (under NDA)

---

**End of Documentation**

**Version:** 2.0-Cloud-FINAL  
**Status:** Ready for Development  
**Classification:** Confidential  

This completes the comprehensive technical documentation for NirmanSetu Portal, covering architecture, database design, UI specifications, compliance matrices, and operational procedures required for a production-ready zero-API cloud compliance platform.