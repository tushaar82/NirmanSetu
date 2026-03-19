# NirmanSetu - Features Documentation

> **NirmanSetu** is a comprehensive construction project management and compliance platform designed for Indian real estate developers and construction companies. It provides end-to-end solutions for project management, regulatory compliance, financial tracking, and workforce management.

---

## Table of Contents

1. [Core Platform Features](#core-platform-features)
2. [Dashboard & Analytics](#dashboard--analytics)
3. [Project Management](#project-management)
4. [RERA Compliance Studio](#rera-compliance-studio)
5. [Labour Management](#labour-management)
6. [Financial Hub](#financial-hub)
7. [Document Vault](#document-vault)
8. [Safety Management](#safety-management)
9. [CLRA Compliance](#clra-compliance)
10. [BOCW Compliance](#bocw-compliance)
11. [Tax Exposure Management](#tax-exposure-management)
12. [DPDP Compliance](#dpdp-compliance)
13. [Contractor Management](#contractor-management)
14. [Daily Progress Reports (DPR)](#daily-progress-reports-dpr)
15. [Payment Requisitions](#payment-requisitions)
16. [Cost Control](#cost-control)
17. [Project Health Monitoring](#project-health-monitoring)
18. [Audit & Reports](#audit--reports)
19. [Settings & Administration](#settings--administration)
20. [AI-Powered Features](#ai-powered-features)

---

## Core Platform Features

### Authentication & Authorization
- **Secure Login System**: JWT-based authentication with token refresh
- **Role-Based Access Control (RBAC)**: Granular permissions for different user roles
- **Password Recovery**: Forgot password functionality with email reset
- **Session Management**: Secure session handling with automatic timeout

### Supported User Roles
| Role | Description |
|------|-------------|
| `super_admin` | Full system access |
| `company_admin` | Company-wide administration |
| `compliance_officer` | Compliance and regulatory management |
| `project_manager` | Project oversight and management |
| `finance_manager` | Financial operations and reporting |
| `site_engineer` | On-site operations and daily reports |
| `viewer` | Read-only access to authorized data |

---

## Dashboard & Analytics

### Main Dashboard
- **Unified Project Command**: Centralized view of all projects, resources, and timelines
- **Real-time Updates**: Live data refresh with intelligent alerts
- **Quick Actions**: One-click access to common tasks

### Dashboard Widgets
- **Compliance Summary Cards**: Overview of compliance status across all modules
- **AI Insights Card**: Intelligent recommendations and early warnings
- **Activity Feed**: Recent actions, updates, and notifications
- **Financial Overview Widget**: Real-time financial metrics and cash flow
- **Project Health Card**: Health indicators for all active projects
- **Project Health Chart**: Visual trend analysis of project metrics
- **Safety Trend Chart**: Historical safety incident tracking
- **Contractor Compliance Gauge**: Visual compliance score for contractors
- **Compliance Calendar**: Upcoming deadlines and filings
- **Risk Alert Banner**: Critical alerts requiring immediate attention

---

## Project Management

### Project Lifecycle Management
- **Project Creation**: Create new projects with detailed information
- **Project Listing**: View all projects with filtering and search
- **Project Details**: Comprehensive project information dashboard
- **Milestone Tracking**: Monitor project milestones and deliverables
- **Timeline Management**: Visual project timelines and Gantt charts

### Project Features
- Multi-project support for large construction companies
- Project categorization and tagging
- Document association with projects
- Team assignment and role management
- Progress tracking against baselines

---

## RERA Compliance Studio

### RERA Project Management
- **Project Registration Tracking**: Monitor RERA registration status
- **Project List View**: All RERA-registered projects in one place
- **Registration Details**: Complete project registration information

### Quarterly Progress Reports (QPR)
- **QPR Wizard**: Step-by-step guided QPR filing process
- **QPR Filing History**: Track all past QPR submissions
- **Auto-fill Capabilities**: Pre-populate forms with project data
- **Deadline Tracking**: Automated reminders for QPR due dates
- **Penalty Prevention**: Alerts to avoid late filing penalties

### RERA Tools
- **Form 3 Certification**: Generate and manage Form 3 certificates
- **RERA Threshold Calculator**: Calculate registration thresholds
- **Escrow Account Management**: Track RERA escrow compliance
- **Compliance Calendar**: RERA-specific filing deadlines

---

## Labour Management

### Worker Management
- **Worker Database**: Comprehensive worker profiles and records
- **Worker Registration**: Onboard new workers with KYC documentation
- **Worker Listing**: Searchable, filterable worker directory
- **Document Management**: Store worker documents (ID proofs, certifications)
- **Skill Tracking**: Record worker skills and certifications

### Attendance Management
- **Attendance Grid**: Daily attendance marking interface
- **Biometric Integration**: Support for biometric attendance systems
- **Shift Management**: Multiple shift handling
- **Overtime Tracking**: Automatic overtime calculation
- **Attendance Reports**: Daily, weekly, and monthly attendance summaries

### Wage Management
- **Wage Calculation**: Automated wage computation based on attendance
- **Wage Rules Engine**: Configurable wage rules and rates
- **Payment Scheduling**: Schedule and track wage payments
- **Wage Register**: Maintain statutory wage registers
- **Deductions Management**: Handle statutory and other deductions

### Labour Welfare Dashboard
- **Welfare Benefits Tracking**: Monitor worker welfare schemes
- **Insurance Management**: Track worker insurance coverage
- **Statutory Compliance**: Labour law compliance monitoring
- **Benefit Distribution**: Record and track welfare benefit disbursement

---

## Financial Hub

### Financial Overview
- **Real-time Dashboard**: Live financial metrics and KPIs
- **Cash Flow Tracking**: Monitor inflows and outflows
- **Budget vs Actual**: Compare planned vs actual spending
- **Expense Categorization**: Categorized expense tracking

### Transaction Management
- **Transaction Recording**: Log all financial transactions
- **Transaction Categories**: Organized expense and income categories
- **Receipt Management**: Attach receipts to transactions
- **Transaction History**: Complete audit trail of all financial activities

### Financial Reports
- **Profit & Loss Statements**: Project and company-level P&L
- **Balance Sheet**: Asset and liability tracking
- **Cash Flow Statements**: Detailed cash flow analysis
- **Custom Reports**: Configurable financial reports

---

## Document Vault

### Document Management
- **Centralized Storage**: Single repository for all project documents
- **Document Upload**: Support for multiple file formats
- **Version Control**: Track document versions and changes
- **Document Search**: Full-text search across documents
- **Folder Organization**: Hierarchical folder structure

### Document Approval Workflow
- **Approval Chains**: Configurable multi-level approval workflows
- **Approval Status Tracking**: Real-time status of document approvals
- **Digital Signatures**: Support for digital signing
- **Rejection Handling**: Comments and resubmission workflow
- **Audit Trail**: Complete history of document approvals

### Document Categories
- Contracts and Agreements
- Compliance Documents
- Financial Records
- Safety Documents
- Labour Documents
- RERA Filings
- Project Drawings and Plans

---

## Safety Management

### Safety Dashboard
- **Safety Metrics Overview**: Key safety performance indicators
- **Incident Trends**: Historical incident analysis
- **Safety Score**: Overall safety performance rating
- **Compliance Status**: Safety regulation compliance tracking

### Incident Management
- **Incident Reporting**: Quick incident logging interface
- **Incident Tracking**: Track incidents from report to resolution
- **Incident Categories**: Classify incidents by type and severity
- **Investigation Records**: Document incident investigations
- **Corrective Actions**: Track corrective measures implementation
- **Incident Analytics**: Pattern analysis and prevention insights

### Safety Features
- **Safety Checklists**: Digital safety inspection checklists
- **Equipment Safety**: Equipment safety record tracking
- **Training Records**: Safety training documentation
- **Safety Alerts**: Real-time safety notifications

---

## CLRA Compliance

### Contract Labour Regulation
- **Statutory Forms**: Auto-generate CLRA statutory forms
  - Form I: Register of Contractors
  - Form II: Register of Workers
  - Form III: Employment Card
  - Form IV: Service Certificate
  - Form V: Muster Roll
  - Form VI: Wages Register
  - Form VII: Deduction Register
  - Form VIII: Overtime Register
  - Form IX: Accident Register
  - Form X: Fine Register
  - Form XI: Advance Register
  - Form XII: Annual Return

### Muster Roll Management
- **Digital Muster Roll**: Electronic muster roll maintenance
- **Attendance Integration**: Sync with attendance system
- **Export to PDF**: Generate printable muster rolls
- **Historical Records**: Access past muster rolls

### Wages Register
- **Automated Wages Register**: Auto-populate from wage calculations
- **Statutory Compliance**: Ensure CLRA compliance in wage records
- **Export Capabilities**: Generate compliant reports

### Contractor Licenses
- **License Tracking**: Monitor contractor license validity
- **Renewal Alerts**: Automated renewal reminders
- **License Documents**: Store license copies and related documents
- **Compliance Status**: Track contractor compliance status

---

## BOCW Compliance

### BOCW Cess Management
- **Cess Calculator**: Calculate BOCW welfare cess
- **Cess Returns**: Generate annual and half-yearly returns
- **Payment Tracking**: Track cess payments
- **Penalty Calculator**: Calculate penalties for delayed payments

### Worker Enrollment
- **Enrollment Tracking**: Track BOCW worker enrollment status
- **Enrollment Forms**: Generate enrollment documentation
- **Benefit Eligibility**: Check worker benefit eligibility
- **Enrollment Reports**: Generate enrollment statistics

### 90-Day Certificates
- **Certificate Tracking**: Monitor 90-day certificate issuance
- **Auto-generation**: Auto-generate certificates on completion
- **Certificate History**: Maintain certificate records
- **Compliance Alerts**: Reminders for certificate issuance

### Welfare Benefits
- **Benefit Tracking**: Track welfare benefit distribution
- **Scheme Management**: Manage various BOCW welfare schemes
- **Claim Processing**: Process and track benefit claims
- **Benefit Reports**: Generate welfare benefit reports

---

## Tax Exposure Management

### Tax Dashboard
- **Tax Liability Overview**: Consolidated tax position view
- **Tax Calendar**: Upcoming tax filing deadlines
- **Compliance Score**: Tax compliance rating
- **Risk Assessment**: Tax risk identification

### GST Returns
- **GST Tracking**: Monitor GST filing status
- **Return Preparation**: Assist in GST return preparation
- **Input Tax Credit**: Track and manage ITC
- **GST Reconciliation**: Reconcile GST data
- **Filing History**: Access past GST returns

### TDS Compliance
- **TDS Calculation**: Calculate TDS on payments
- **TDS Returns**: Generate TDS return forms
- **TDS Certificates**: Generate and track TDS certificates
- **26AS Reconciliation**: Reconcile with Form 26AS

### RCM (Reverse Charge Mechanism) Tracker
- **RCM Tracking**: Monitor RCM liabilities
- **Input Tracking**: Track RCM eligible inputs
- **Payment Reminders**: RCM payment deadline alerts
- **RCM Reports**: Generate RCM compliance reports

---

## DPDP Compliance

### Consent Management
- **Consent Records**: Maintain consent records as per DPDP Act
- **Consent Templates**: Pre-defined consent forms
- **Consent Withdrawal**: Handle consent withdrawal requests
- **Consent Audit Trail**: Track consent history

### Aadhaar Masking
- **Masking Tool**: Mask Aadhaar numbers as per regulations
- **Validation**: Validate Aadhaar format before masking
- **Bulk Masking**: Process multiple Aadhaar numbers
- **Compliance Check**: Ensure DPDP compliance for Aadhaar data

### Data Breach Management
- **Breach Reporting**: Report and track data breaches
- **Incident Response**: Manage breach response workflow
- **Regulatory Reporting**: Generate breach reports for authorities
- **Breach Analytics**: Analyze breach patterns

### SDF Compliance
- **SDF Tracking**: Track Sensitive Data Fiduciary compliance
- **Compliance Checklist**: DPDP compliance checklist
- **Data Protection Impact Assessment**: DPIA documentation
- **Compliance Reports**: Generate DPDP compliance reports

---

## Contractor Management

### Contractor Directory
- **Contractor Profiles**: Comprehensive contractor information
- **Contractor Search**: Find contractors by various criteria
- **Rating System**: Contractor performance ratings
- **Document Repository**: Store contractor documents

### Contractor Details
- **Contract History**: Historical contract information
- **Performance Tracking**: Monitor contractor performance
- **Compliance Status**: Track contractor compliance
- **Payment History**: Historical payment records

### Contractor Compliance
- **License Verification**: Verify contractor licenses
- **Document Tracking**: Track required contractor documents
- **Compliance Alerts**: Notifications for expiring documents
- **Blacklisting**: Manage blacklisted contractors

---

## Daily Progress Reports (DPR)

### DPR Management
- **Daily Reporting**: Capture daily site progress
- **Multi-site Support**: Handle multiple site reports
- **Photo Documentation**: Attach site photographs
- **Weather Recording**: Log weather conditions

### DPR Features
- **Manpower Reporting**: Daily manpower deployment
- **Equipment Usage**: Track equipment utilization
- **Material Receipt**: Record material deliveries
- **Work Progress**: Quantify work completed
- **Issues & Delays**: Document site issues and delays

### DPR Analytics
- **Progress Tracking**: Track project progress over time
- **Productivity Analysis**: Analyze site productivity
- **Delay Analysis**: Identify and analyze delays
- **Comparative Reports**: Compare planned vs actual progress

---

## Payment Requisitions

### Payment Workflow
- **Requisition Creation**: Create payment requisitions
- **Approval Workflow**: Multi-level approval process
- **Status Tracking**: Real-time payment status
- **Payment Scheduling**: Schedule future payments

### Payment Features
- **Vendor Payments**: Manage vendor payment requests
- **Contractor Payments**: Process contractor payments
- **Advance Payments**: Handle advance payment requests
- **Retention Money**: Track retention money releases

### Payment Reports
- **Payment History**: Complete payment records
- **Outstanding Payments**: Track pending payments
- **Payment Forecasting**: Predict future cash requirements
- **Vendor Statements**: Generate vendor account statements

---

## Cost Control

### Budget Management
- **Budget Creation**: Define project budgets
- **Budget Allocation**: Allocate budget to cost centers
- **Budget Monitoring**: Track budget utilization
- **Variance Analysis**: Analyze budget vs actual

### Cost Tracking
- **Cost Centers**: Define and manage cost centers
- **Expense Tracking**: Track all project expenses
- **Cost Forecasting**: Predict future costs
- **Cost Trends**: Analyze cost trends over time

### Cost Reports
- **Cost Variance Reports**: Detailed variance analysis
- **Earned Value Analysis**: EVM metrics and reports
- **Cost Performance Index**: CPI tracking
- **Schedule Performance Index**: SPI tracking

---

## Project Health Monitoring

### Health Metrics
- **Overall Health Score**: Composite project health indicator
- **Schedule Health**: Timeline adherence metrics
- **Cost Health**: Budget performance metrics
- **Quality Health**: Quality compliance metrics
- **Safety Health**: Safety performance metrics

### Health Dashboard
- **Health Trend Charts**: Historical health trends
- **Risk Indicators**: Visual risk indicators
- **Early Warning System**: Predictive risk alerts
- **Comparative Analysis**: Compare health across projects

### Health Reporting
- **Health Reports**: Detailed health analysis reports
- **Executive Summaries**: High-level health summaries
- **Actionable Insights**: Specific improvement recommendations

---

## Audit & Reports

### Audit Trail
- **Activity Logging**: Log all user activities
- **Change Tracking**: Track data changes
- **User Actions**: Record who did what and when
- **Compliance Audit**: Compliance-focused audit trails

### Audit Features
- **Searchable Logs**: Search and filter audit logs
- **Export Logs**: Export audit data
- **Log Retention**: Configurable log retention policies
- **Tamper-proof**: Secure, immutable audit records

### Report Center
- **Standard Reports**: Pre-built report templates
- **Custom Reports**: Build custom reports
- **Scheduled Reports**: Automated report generation
- **Report Export**: Export in multiple formats (PDF, Excel, CSV)

---

## Settings & Administration

### User Management
- **User Creation**: Add new users to the system
- **Role Assignment**: Assign and modify user roles
- **User Deactivation**: Disable user accounts
- **User Activity**: Monitor user activity

### Approval Matrix
- **Workflow Configuration**: Define approval hierarchies
- **Role-based Approvals**: Set approval limits by role
- **Multi-level Approvals**: Configure complex approval chains
- **Delegation**: Temporary approval delegation

### System Settings
- **Company Settings**: Configure company information
- **Notification Preferences**: Set notification rules
- **Integration Settings**: Configure external integrations
- **Backup & Restore**: Data backup management

---

## AI-Powered Features

### AI Insights
- **Predictive Analytics**: Forecast project delays and cost overruns
- **Risk Prediction**: AI-driven risk identification
- **Anomaly Detection**: Detect unusual patterns
- **Recommendation Engine**: Actionable improvement suggestions

### Intelligent Automation
- **Smart Templates**: Context-aware form templates
- **Auto-fill**: Intelligent data pre-population
- **Document Classification**: Automatic document categorization
- **Data Extraction**: Extract data from uploaded documents

### Natural Language Processing
- **Smart Search**: Natural language query support
- **Chat Interface**: Conversational interface for queries
- **Document Summarization**: Auto-summarize long documents

---

## Mobile Responsiveness

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Touch-friendly Interface**: Optimized for touch interactions
- **Offline Support**: Limited offline functionality
- **Mobile App**: Progressive Web App (PWA) support

---

## Integrations

### External Integrations
- **RERA Portals**: Direct integration with state RERA portals
- **Payment Gateways**: Integration with payment processors
- **Email Services**: Automated email notifications
- **SMS Services**: SMS alerts and notifications
- **Storage Services**: Cloud storage integration

---

## Security Features

### Data Security
- **Encryption**: Data encryption at rest and in transit
- **Secure APIs**: API security with token-based auth
- **Access Logs**: Detailed access logging
- **Data Backup**: Automated backup procedures

### Compliance Security
- **GDPR Compliance**: Data protection compliance
- **SOC 2**: Security controls for data handling
- **ISO 27001**: Information security management

---

## Support & Help

### Help Center
- **Knowledge Base**: Comprehensive documentation
- **Video Tutorials**: Step-by-step video guides
- **FAQ Section**: Frequently asked questions
- **User Guides**: Detailed feature documentation

### Support Features
- **Ticket System**: Raise support tickets
- **Live Chat**: Real-time support chat
- **Feedback**: Submit feature requests and feedback

---

## Technical Specifications

### Frontend Stack
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v7
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation

### Backend Integration
- **API**: RESTful API with Axios
- **Authentication**: JWT with refresh tokens
- **File Upload**: Multipart form data support
- **Real-time**: WebSocket support for live updates

---

## Roadmap Features (Upcoming)

- Mobile native apps (iOS & Android)
- Advanced AI/ML capabilities
- Blockchain-based document verification
- Integration with government e-services
- Advanced BI and analytics
- Multi-language support
- Vendor portal
- Client portal
- IoT device integration
- Drone integration for site surveys

---

*Last Updated: March 2026*
*Version: 1.0*
