import { http, HttpResponse } from 'msw';
import type { 
  PFCompliance, 
  ESICompliance, 
  WageCompliance,
  ContractLabourLicense,
  MaternityBenefitCompliance,
  BonusCompliance,
  GratuityCompliance,
  LabourWelfareAlert
} from '@/types/labourWelfare';

// Mock data
const pfComplianceData: PFCompliance[] = [
  {
    id: 'pf-1',
    projectId: '1',
    month: '2026-01',
    status: 'filed',
    challanDetails: {
      challanNumber: 'CHL-EPF-202601-001',
      challanDate: '2026-01-15',
      epfoRegion: 'Mumbai',
      establishmentCode: 'MH/BAN/12345',
      amount: 450000,
      paymentMode: 'online',
      transactionId: 'EPFO123456789',
      documentUrl: '/documents/pf-challan-001.pdf',
    },
    ecrDetails: {
      ecrNumber: 'ECR-2026-001',
      ecrDate: '2026-01-15',
      totalMembers: 145,
      newJoinings: 8,
      exits: 3,
      wages: 1850000,
      employeeShare: 222000,
      employerShare: 202500,
      adminCharges: 7500,
      edliCharges: 1500,
      totalContribution: 433500,
    },
    contributions: {
      employeeShare: 222000,
      employerShare: 202500,
      adminCharges: 7500,
      inspectionCharges: 0,
      edliCharges: 1500,
      edliAdminCharges: 750,
      total: 434250,
    },
    filingDeadline: '2026-01-15',
    filingDate: '2026-01-15',
    delayDays: 0,
    penaltyAmount: 0,
    remarks: 'Filed on time',
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'pf-2',
    projectId: '1',
    month: '2026-02',
    status: 'pending',
    challanDetails: {
      challanNumber: '',
      challanDate: '',
      epfoRegion: 'Mumbai',
      establishmentCode: 'MH/BAN/12345',
      amount: 0,
      paymentMode: 'online',
    },
    ecrDetails: {
      ecrNumber: '',
      ecrDate: '',
      totalMembers: 150,
      newJoinings: 5,
      exits: 0,
      wages: 1920000,
      employeeShare: 230400,
      employerShare: 210000,
      adminCharges: 7500,
      edliCharges: 1500,
      totalContribution: 449400,
    },
    contributions: {
      employeeShare: 230400,
      employerShare: 210000,
      adminCharges: 7500,
      inspectionCharges: 0,
      edliCharges: 1500,
      edliAdminCharges: 750,
      total: 450150,
    },
    filingDeadline: '2026-02-15',
    filingDate: null,
    delayDays: 0,
    penaltyAmount: 0,
    remarks: 'Pending filing',
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-01T10:00:00Z',
  },
];

const esiComplianceData: ESICompliance[] = [
  {
    id: 'esi-1',
    projectId: '1',
    month: '2026-01',
    status: 'filed',
    challanDetails: {
      challanNumber: 'CHL-ESI-202601-001',
      challanDate: '2026-01-21',
      esiRegion: 'Mumbai',
      employerCode: '31-00-123456-000',
      amount: 82500,
      paymentMode: 'online',
      transactionId: 'ESI987654321',
      documentUrl: '/documents/esi-challan-001.pdf',
    },
    contributions: {
      employeeShare: 16500,
      employerShare: 66000,
      totalWages: 550000,
      totalContribution: 82500,
      employeeCount: 125,
    },
    ipRegistrations: [
      { ipNumber: '31-00-123456-001', name: 'Ramesh Kumar', aadhaarNumber: 'XXXX-XXXX-1234', dateOfJoining: '2026-01-01', wages: 15000, status: 'active' },
      { ipNumber: '31-00-123456-002', name: 'Suresh Yadav', aadhaarNumber: 'XXXX-XXXX-1235', dateOfJoining: '2026-01-05', wages: 12000, status: 'active' },
    ],
    filingDeadline: '2026-01-21',
    filingDate: '2026-01-21',
    delayDays: 0,
    penaltyAmount: 0,
    remarks: 'Filed on time',
    createdAt: '2026-01-21T10:00:00Z',
    updatedAt: '2026-01-21T10:00:00Z',
  },
  {
    id: 'esi-2',
    projectId: '1',
    month: '2026-02',
    status: 'pending',
    challanDetails: {
      challanNumber: '',
      challanDate: '',
      esiRegion: 'Mumbai',
      employerCode: '31-00-123456-000',
      amount: 0,
      paymentMode: 'online',
    },
    contributions: {
      employeeShare: 17200,
      employerShare: 68800,
      totalWages: 575000,
      totalContribution: 86000,
      employeeCount: 130,
    },
    ipRegistrations: [],
    filingDeadline: '2026-02-21',
    filingDate: null,
    delayDays: 0,
    penaltyAmount: 0,
    remarks: 'Pending filing',
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-01T10:00:00Z',
  },
];

const wageComplianceData: WageCompliance[] = [
  {
    id: 'wage-1',
    projectId: '1',
    category: 'unskilled',
    state: 'Maharashtra',
    zone: 'urban',
    minimumWage: 12000,
    actualWage: 13500,
    complianceStatus: 'compliant',
    varianceAmount: 1500,
    variancePercent: 12.5,
    effectiveDate: '2024-01-01',
    revisionDate: '2024-07-01',
    notificationNumber: 'MHW/LAB/2024/001',
    workersAffected: 45,
    remarks: 'Compliant - paying above minimum wage',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'wage-2',
    projectId: '1',
    category: 'semi_skilled',
    state: 'Maharashtra',
    zone: 'urban',
    minimumWage: 15000,
    actualWage: 16500,
    complianceStatus: 'compliant',
    varianceAmount: 1500,
    variancePercent: 10.0,
    effectiveDate: '2024-01-01',
    revisionDate: '2024-07-01',
    notificationNumber: 'MHW/LAB/2024/001',
    workersAffected: 35,
    remarks: 'Compliant - paying above minimum wage',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'wage-3',
    projectId: '1',
    category: 'skilled',
    state: 'Maharashtra',
    zone: 'urban',
    minimumWage: 18000,
    actualWage: 18000,
    complianceStatus: 'partial',
    varianceAmount: 0,
    variancePercent: 0,
    effectiveDate: '2024-01-01',
    revisionDate: '2024-07-01',
    notificationNumber: 'MHW/LAB/2024/001',
    workersAffected: 25,
    remarks: 'At minimum wage - should review',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

const licenseData: ContractLabourLicense[] = [
  {
    id: 'lic-1',
    projectId: '1',
    contractorId: 'cntr-1',
    contractorName: 'ABC Construction Works',
    licenseNumber: 'MCL/2024/001',
    issuingAuthority: 'Labour Commissioner, Mumbai',
    issueDate: '2024-01-15',
    expiryDate: '2025-01-14',
    validTill: '2025-01-14',
    maxWorkersAllowed: 100,
    currentWorkers: 78,
    renewalStatus: 'expiring_soon',
    renewalApplicationDate: null,
    renewalReceiptNumber: null,
    principalEmployer: 'BuildCorp Developers Pvt Ltd',
    natureOfWork: 'Civil Construction, Masonry, Carpentry',
    licenseFee: 5000,
    securityDeposit: 25000,
    documentUrl: '/documents/license-001.pdf',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'lic-2',
    projectId: '1',
    contractorId: 'cntr-2',
    contractorName: 'XYZ Electrical Contractors',
    licenseNumber: 'MCL/2024/002',
    issuingAuthority: 'Labour Commissioner, Mumbai',
    issueDate: '2024-03-01',
    expiryDate: '2025-02-28',
    validTill: '2025-02-28',
    maxWorkersAllowed: 50,
    currentWorkers: 32,
    renewalStatus: 'valid',
    renewalApplicationDate: null,
    renewalReceiptNumber: null,
    principalEmployer: 'BuildCorp Developers Pvt Ltd',
    natureOfWork: 'Electrical Installation and Maintenance',
    licenseFee: 3000,
    securityDeposit: 15000,
    documentUrl: '/documents/license-002.pdf',
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-03-01T00:00:00Z',
  },
];

const maternityData: MaternityBenefitCompliance[] = [
  {
    id: 'mat-1',
    projectId: '1',
    employeeId: 'EMP-001',
    employeeName: 'Priya Sharma',
    uanNumber: '101234567890',
    expectedDeliveryDate: '2026-04-15',
    leaveStartDate: '2026-02-15',
    leaveEndDate: '2026-06-15',
    leaveDuration: 122,
    benefitAmount: 162500,
    paymentStatus: 'pending',
    paymentDate: null,
    medicalBonus: 5000,
    nursingBreaks: true,
    crecheFacility: true,
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-01-15T00:00:00Z',
  },
];

const bonusData: BonusCompliance[] = [
  {
    id: 'bonus-1',
    projectId: '1',
    financialYear: '2024-25',
    eligibleEmployees: 150,
    totalBonusPaid: 225000,
    minimumBonusRate: 8.33,
    maximumBonusRate: 20,
    applicableRate: 10,
    salaryCeiling: 21000,
    paymentDeadline: '2025-11-30',
    paymentDate: '2025-11-15',
    status: 'paid',
    createdAt: '2025-04-01T00:00:00Z',
    updatedAt: '2025-11-15T00:00:00Z',
  },
];

const gratuityData: GratuityCompliance[] = [
  {
    id: 'grat-1',
    projectId: '1',
    financialYear: '2024-25',
    eligibleEmployees: 12,
    totalGratuityProvision: 850000,
    actualPayments: 125000,
    insurancePremium: 75000,
    groupGratuityScheme: true,
    nomineeDetailsUpdated: true,
    status: 'compliant',
    createdAt: '2025-04-01T00:00:00Z',
    updatedAt: '2025-04-01T00:00:00Z',
  },
];

const alertsData: LabourWelfareAlert[] = [
  {
    id: 'alert-1',
    projectId: '1',
    type: 'pf_filing_due',
    severity: 'warning',
    title: 'PF Filing Due',
    description: 'February 2026 PF filing deadline approaching on 15th Feb',
    deadline: '2026-02-15',
    daysRemaining: 5,
    actionRequired: 'Prepare ECR and make challan payment',
    actionUrl: '/labour/pf',
    isRead: false,
    createdAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'alert-2',
    projectId: '1',
    type: 'license_expiring',
    severity: 'critical',
    title: 'License Expiring Soon',
    description: 'Contract Labour License for ABC Construction Works expires on 14th Jan 2025',
    deadline: '2025-01-14',
    daysRemaining: 2,
    actionRequired: 'Initiate renewal process immediately',
    actionUrl: '/labour/licenses',
    isRead: false,
    createdAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'alert-3',
    projectId: '1',
    type: 'maternity_benefit_pending',
    severity: 'info',
    title: 'Maternity Benefit Pending',
    description: 'Payment pending for Priya Sharma maternity leave',
    deadline: '2026-02-28',
    daysRemaining: 15,
    actionRequired: 'Process payment as per MLWP act',
    actionUrl: '/labour/maternity',
    isRead: false,
    createdAt: '2026-02-10T10:00:00Z',
  },
];

// Generate handlers
export const labourWelfareHandlers = [
  // PF Compliance Handlers
  http.get('/api/labour/pf', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? pfComplianceData.filter(p => p.projectId === projectId)
      : pfComplianceData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.get('/api/labour/pf/:id', ({ params }) => {
    const id = params.id as string;
    const item = pfComplianceData.find(p => p.id === id);
    if (!item) {
      return HttpResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json({ data: item, success: true });
  }),
  
  http.post('/api/labour/pf', async ({ request }) => {
    const data = await request.json() as Partial<PFCompliance>;
    const newItem: PFCompliance = {
      ...data,
      id: `pf-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as PFCompliance;
    pfComplianceData.push(newItem);
    return HttpResponse.json({ data: newItem, success: true });
  }),
  
  http.patch('/api/labour/pf/:id', async ({ params, request }) => {
    const id = params.id as string;
    const index = pfComplianceData.findIndex(p => p.id === id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    const data = await request.json() as Partial<PFCompliance>;
    pfComplianceData[index] = { ...pfComplianceData[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json({ data: pfComplianceData[index], success: true });
  }),
  
  http.get('/api/labour/pf/pending', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = pfComplianceData.filter(p => 
      p.status === 'pending' && (!projectId || p.projectId === projectId)
    );
    return HttpResponse.json({ data, success: true });
  }),
  
  http.get('/api/labour/pf/overdue', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = pfComplianceData.filter(p => 
      p.status === 'overdue' && (!projectId || p.projectId === projectId)
    );
    return HttpResponse.json({ data, success: true });
  }),
  
  // ESI Compliance Handlers
  http.get('/api/labour/esi', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? esiComplianceData.filter(e => e.projectId === projectId)
      : esiComplianceData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.get('/api/labour/esi/:id', ({ params }) => {
    const id = params.id as string;
    const item = esiComplianceData.find(e => e.id === id);
    if (!item) {
      return HttpResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json({ data: item, success: true });
  }),
  
  http.post('/api/labour/esi', async ({ request }) => {
    const data = await request.json() as Partial<ESICompliance>;
    const newItem: ESICompliance = {
      ...data,
      id: `esi-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as ESICompliance;
    esiComplianceData.push(newItem);
    return HttpResponse.json({ data: newItem, success: true });
  }),
  
  http.patch('/api/labour/esi/:id', async ({ params, request }) => {
    const id = params.id as string;
    const index = esiComplianceData.findIndex(e => e.id === id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    const data = await request.json() as Partial<ESICompliance>;
    esiComplianceData[index] = { ...esiComplianceData[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json({ data: esiComplianceData[index], success: true });
  }),
  
  // Wage Compliance Handlers
  http.get('/api/labour/wages', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? wageComplianceData.filter(w => w.projectId === projectId)
      : wageComplianceData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.post('/api/labour/wages', async ({ request }) => {
    const data = await request.json() as Partial<WageCompliance>;
    const newItem: WageCompliance = {
      ...data,
      id: `wage-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as WageCompliance;
    wageComplianceData.push(newItem);
    return HttpResponse.json({ data: newItem, success: true });
  }),
  
  http.get('/api/labour/wages/non-compliant', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = wageComplianceData.filter(w => 
      w.complianceStatus === 'non_compliant' && (!projectId || w.projectId === projectId)
    );
    return HttpResponse.json({ data, success: true });
  }),
  
  // License Handlers
  http.get('/api/labour/licenses', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? licenseData.filter(l => l.projectId === projectId)
      : licenseData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.post('/api/labour/licenses', async ({ request }) => {
    const data = await request.json() as Partial<ContractLabourLicense>;
    const newItem: ContractLabourLicense = {
      ...data,
      id: `lic-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as ContractLabourLicense;
    licenseData.push(newItem);
    return HttpResponse.json({ data: newItem, success: true });
  }),
  
  http.patch('/api/labour/licenses/:id', async ({ params, request }) => {
    const id = params.id as string;
    const index = licenseData.findIndex(l => l.id === id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    const data = await request.json() as Partial<ContractLabourLicense>;
    licenseData[index] = { ...licenseData[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json({ data: licenseData[index], success: true });
  }),
  
  http.get('/api/labour/licenses/expiring-soon', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const days = parseInt(url.searchParams.get('days') || '30');
    const now = new Date();
    const data = licenseData.filter(l => {
      const expiry = new Date(l.expiryDate);
      const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diff <= days && diff > 0 && (!projectId || l.projectId === projectId);
    });
    return HttpResponse.json({ data, success: true });
  }),
  
  // Maternity Benefit Handlers
  http.get('/api/labour/maternity', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? maternityData.filter(m => m.projectId === projectId)
      : maternityData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.post('/api/labour/maternity', async ({ request }) => {
    const data = await request.json() as Partial<MaternityBenefitCompliance>;
    const newItem: MaternityBenefitCompliance = {
      ...data,
      id: `mat-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as MaternityBenefitCompliance;
    maternityData.push(newItem);
    return HttpResponse.json({ data: newItem, success: true });
  }),
  
  http.get('/api/labour/maternity/active', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const now = new Date().toISOString().split('T')[0];
    const data = maternityData.filter(m => 
      m.leaveStartDate <= now && m.leaveEndDate >= now && (!projectId || m.projectId === projectId)
    );
    return HttpResponse.json({ data, success: true });
  }),
  
  // Bonus Handlers
  http.get('/api/labour/bonus', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? bonusData.filter(b => b.projectId === projectId)
      : bonusData;
    return HttpResponse.json({ data, success: true });
  }),
  
  // Gratuity Handlers
  http.get('/api/labour/gratuity', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? gratuityData.filter(g => g.projectId === projectId)
      : gratuityData;
    return HttpResponse.json({ data, success: true });
  }),
  
  // Summary & Dashboard Handlers
  http.get('/api/labour/summary', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const month = url.searchParams.get('month') || '2026-02';
    
    const pf = pfComplianceData.find(p => p.projectId === projectId && p.month === month);
    const esi = esiComplianceData.find(e => e.projectId === projectId && e.month === month);
    
    const summary = {
      projectId: projectId || '1',
      projectName: 'Green Valley Residences',
      month,
      pf: {
        status: pf?.status || 'pending',
        totalContribution: pf?.contributions?.total || 0,
        memberCount: pf?.ecrDetails?.totalMembers || 0,
        filingDeadline: pf?.filingDeadline || '2026-02-15',
        daysRemaining: 5,
        lastFiled: pfComplianceData.find(p => p.projectId === projectId && p.status === 'filed')?.filingDate || null,
      },
      esi: {
        status: esi?.status || 'pending',
        totalContribution: esi?.contributions?.totalContribution || 0,
        employeeCount: esi?.contributions?.employeeCount || 0,
        filingDeadline: esi?.filingDeadline || '2026-02-21',
        daysRemaining: 11,
        lastFiled: esiComplianceData.find(e => e.projectId === projectId && e.status === 'filed')?.filingDate || null,
      },
      wages: {
        compliantCategories: wageComplianceData.filter(w => w.projectId === projectId && w.complianceStatus === 'compliant').length,
        totalCategories: wageComplianceData.filter(w => w.projectId === projectId).length,
        nonCompliantAreas: wageComplianceData
          .filter(w => w.projectId === projectId && w.complianceStatus === 'non_compliant')
          .map(w => w.category),
      },
      licenses: {
        valid: licenseData.filter(l => l.projectId === projectId && l.renewalStatus === 'valid').length,
        expiringSoon: licenseData.filter(l => l.projectId === projectId && l.renewalStatus === 'expiring_soon').length,
        expired: licenseData.filter(l => l.projectId === projectId && l.renewalStatus === 'expired').length,
        total: licenseData.filter(l => l.projectId === projectId).length,
      },
      maternity: {
        activeCases: maternityData.filter(m => m.projectId === projectId).length,
        pendingPayments: maternityData.filter(m => m.projectId === projectId && m.paymentStatus === 'pending').length,
      },
      overallCompliance: 78,
    };
    
    return HttpResponse.json({ data: summary, success: true });
  }),
  
  http.get('/api/labour/dashboard', () => {
    return HttpResponse.json({
      data: {
        totalPFContributions: pfComplianceData.reduce((sum, p) => sum + (p.contributions?.total || 0), 0),
        totalESIContributions: esiComplianceData.reduce((sum, e) => sum + (e.contributions?.totalContribution || 0), 0),
        totalWorkers: 150,
        complianceRate: 78,
        pendingFilings: 2,
        expiringLicenses: 1,
        wageViolations: 0,
        alerts: alertsData,
      },
      success: true,
    });
  }),
  
  // Alert Handlers
  http.get('/api/labour/alerts', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = projectId 
      ? alertsData.filter(a => a.projectId === projectId)
      : alertsData;
    return HttpResponse.json({ data, success: true });
  }),
  
  http.patch('/api/labour/alerts/:id/read', ({ params }) => {
    const id = params.id as string;
    const index = alertsData.findIndex(a => a.id === id);
    if (index !== -1) {
      alertsData[index].isRead = true;
    }
    return HttpResponse.json({ data: alertsData[index], success: true });
  }),
  
  http.get('/api/labour/alerts/critical', ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const data = alertsData.filter(a => 
      a.severity === 'critical' && (!projectId || a.projectId === projectId)
    );
    return HttpResponse.json({ data, success: true });
  }),
];
