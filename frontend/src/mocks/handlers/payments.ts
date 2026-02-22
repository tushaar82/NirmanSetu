import { http, HttpResponse } from 'msw';
import type { PaymentRequisition, PaymentRequisitionCreateInput } from '@/types';

// Mock Payment Requisitions
const mockRequisitions: PaymentRequisition[] = [
  {
    id: 'pay-req-001',
    projectId: 'proj_001',
    projectName: 'Sunrise Residency Phase 1',
    contractorId: 'cont_001',
    contractorName: 'ABC Construction Ltd',
    billType: 'running',
    billNumber: 'RB/2026/001',
    billDate: '2026-02-15',
    billPeriod: {
      from: '2026-02-01',
      to: '2026-02-15',
    },
    grossAmount: 1500000,
    tdsAmount: 30000,
    gstAmount: 270000,
    retentionAmount: 75000,
    advanceDeduction: 50000,
    otherDeductions: 10000,
    netAmount: 1605000,
    workDetails: [
      {
        id: 'wd-001',
        description: 'RCC work for Tower A - Level 1',
        quantity: 100,
        unit: 'cum',
        rate: 5000,
        amount: 500000,
      },
      {
        id: 'wd-002',
        description: 'Brickwork for Tower B - Level 1',
        quantity: 200,
        unit: 'sqm',
        rate: 800,
        amount: 160000,
      },
      {
        id: 'wd-003',
        description: 'Plastering work',
        quantity: 500,
        unit: 'sqm',
        rate: 250,
        amount: 125000,
      },
    ],
    supportingDocuments: [
      {
        id: 'doc-001',
        name: 'Bill of Quantities.pdf',
        url: '#',
        type: 'application/pdf',
        uploadedAt: '2026-02-15T10:00:00Z',
      },
    ],
    remarks: 'Regular running bill for February first half',
    priority: 'normal',
    status: 'approved',
    approvalWorkflow: [
      {
        id: 'stage-001',
        stage: 1,
        role: 'site_engineer',
        approverName: 'Rajesh Kumar',
        approverId: 'user-003',
        status: 'approved',
        remarks: 'Work verified on site',
        approvedAt: '2026-02-15T14:30:00Z',
        thresholdAmount: 0,
      },
      {
        id: 'stage-002',
        stage: 2,
        role: 'project_manager',
        approverName: 'Suresh Patel',
        approverId: 'user-002',
        status: 'approved',
        remarks: 'Approved for payment',
        approvedAt: '2026-02-16T10:00:00Z',
        thresholdAmount: 1000000,
      },
      {
        id: 'stage-003',
        stage: 3,
        role: 'finance_manager',
        approverName: 'Priya Sharma',
        approverId: 'user-004',
        status: 'approved',
        remarks: 'Financial verification complete',
        approvedAt: '2026-02-16T15:00:00Z',
        thresholdAmount: 500000,
      },
    ],
    requestedBy: 'user-003',
    requestedByName: 'Rajesh Kumar',
    requestedAt: '2026-02-15T10:00:00Z',
    approvedAt: '2026-02-16T15:00:00Z',
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-02-16T15:00:00Z',
  },
  {
    id: 'pay-req-002',
    projectId: 'proj_001',
    projectName: 'Sunrise Residency Phase 1',
    contractorId: 'cont_002',
    contractorName: 'XYZ Builders',
    billType: 'running',
    billNumber: 'RB/2026/002',
    billDate: '2026-02-18',
    billPeriod: {
      from: '2026-02-01',
      to: '2026-02-18',
    },
    grossAmount: 850000,
    tdsAmount: 17000,
    gstAmount: 153000,
    retentionAmount: 42500,
    advanceDeduction: 25000,
    otherDeductions: 5000,
    netAmount: 913500,
    workDetails: [
      {
        id: 'wd-004',
        description: 'Electrical conduiting work',
        quantity: 300,
        unit: 'm',
        rate: 150,
        amount: 45000,
      },
      {
        id: 'wd-005',
        description: 'Plumbing work',
        quantity: 150,
        unit: 'm',
        rate: 200,
        amount: 30000,
      },
    ],
    supportingDocuments: [],
    remarks: 'MEP work bill',
    priority: 'high',
    status: 'under_review',
    approvalWorkflow: [
      {
        id: 'stage-004',
        stage: 1,
        role: 'site_engineer',
        approverName: 'Rajesh Kumar',
        approverId: 'user-003',
        status: 'approved',
        remarks: 'Work verified',
        approvedAt: '2026-02-18T16:00:00Z',
        thresholdAmount: 0,
      },
      {
        id: 'stage-005',
        stage: 2,
        role: 'project_manager',
        approverName: 'Suresh Patel',
        approverId: 'user-002',
        status: 'pending',
        thresholdAmount: 1000000,
      },
      {
        id: 'stage-006',
        stage: 3,
        role: 'finance_manager',
        status: 'pending',
        thresholdAmount: 500000,
      },
    ],
    requestedBy: 'user-003',
    requestedByName: 'Rajesh Kumar',
    requestedAt: '2026-02-18T14:00:00Z',
    createdAt: '2026-02-18T14:00:00Z',
    updatedAt: '2026-02-18T16:00:00Z',
  },
  {
    id: 'pay-req-003',
    projectId: 'proj_001',
    projectName: 'Sunrise Residency Phase 1',
    contractorId: 'cont_001',
    contractorName: 'ABC Construction Ltd',
    billType: 'advance',
    billNumber: 'ADV/2026/001',
    billDate: '2026-02-20',
    billPeriod: {
      from: '2026-02-20',
      to: '2026-02-20',
    },
    grossAmount: 500000,
    tdsAmount: 10000,
    gstAmount: 90000,
    retentionAmount: 0,
    advanceDeduction: 0,
    otherDeductions: 0,
    netAmount: 580000,
    workDetails: [],
    supportingDocuments: [
      {
        id: 'doc-002',
        name: 'Advance Request Letter.pdf',
        url: '#',
        type: 'application/pdf',
        uploadedAt: '2026-02-20T09:00:00Z',
      },
    ],
    remarks: 'Advance payment for material procurement',
    priority: 'urgent',
    status: 'submitted',
    approvalWorkflow: [
      {
        id: 'stage-007',
        stage: 1,
        role: 'site_engineer',
        status: 'pending',
        thresholdAmount: 0,
      },
      {
        id: 'stage-008',
        stage: 2,
        role: 'project_manager',
        status: 'pending',
        thresholdAmount: 1000000,
      },
      {
        id: 'stage-009',
        stage: 3,
        role: 'finance_manager',
        status: 'pending',
        thresholdAmount: 500000,
      },
    ],
    requestedBy: 'user-003',
    requestedByName: 'Rajesh Kumar',
    requestedAt: '2026-02-20T09:00:00Z',
    createdAt: '2026-02-20T09:00:00Z',
    updatedAt: '2026-02-20T09:00:00Z',
  },
];

// Helper to generate unique IDs
const generateId = () => `pay-req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Default approval workflow based on amount
const getApprovalWorkflow = (amount: number) => {
  const workflow = [
    {
      id: `stage-${Date.now()}-1`,
      stage: 1,
      role: 'site_engineer',
      status: 'pending' as const,
      thresholdAmount: 0,
    },
    {
      id: `stage-${Date.now()}-2`,
      stage: 2,
      role: 'project_manager',
      status: 'pending' as const,
      thresholdAmount: 100000,
    },
  ];
  
  if (amount >= 500000) {
    workflow.push({
      id: `stage-${Date.now()}-3`,
      stage: 3,
      role: 'finance_manager',
      status: 'pending' as const,
      thresholdAmount: 500000,
    });
  }
  
  if (amount >= 2000000) {
    workflow.push({
      id: `stage-${Date.now()}-4`,
      stage: 4,
      role: 'company_admin',
      status: 'pending' as const,
      thresholdAmount: 2000000,
    });
  }
  
  return workflow;
};

export const paymentsHandlers = [
  // Get all requisitions
  http.get('/api/payments/requisitions', async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    return HttpResponse.json({
      success: true,
      data: mockRequisitions.sort((a: PaymentRequisition, b: PaymentRequisition) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    });
  }),

  // Get requisition by ID
  http.get('/api/payments/requisitions/:id', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    const requisition = mockRequisitions.find((r: PaymentRequisition) => r.id === id);
    if (!requisition) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json({
      success: true,
      data: requisition,
    });
  }),

  // Create requisition
  http.post('/api/payments/requisitions', async ({ request }) => {
    const data = await request.json() as PaymentRequisitionCreateInput;
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const newRequisition: PaymentRequisition = {
      id: generateId(),
      projectId: data.projectId,
      projectName: 'Sunrise Residency Phase 1',
      contractorId: data.contractorId,
      contractorName: data.contractorId === 'cont_001' ? 'ABC Construction Ltd' : 'XYZ Builders',
      billType: data.billType,
      billNumber: data.billNumber,
      billDate: data.billDate,
      billPeriod: data.billPeriod,
      grossAmount: data.grossAmount,
      tdsAmount: data.tdsAmount,
      gstAmount: data.gstAmount,
      retentionAmount: data.retentionAmount,
      advanceDeduction: data.advanceDeduction,
      otherDeductions: data.otherDeductions,
      netAmount: data.netAmount,
      workDetails: data.workDetails.map((w, idx) => ({
        ...w,
        id: `wd-${Date.now()}-${idx}`,
      })),
      supportingDocuments: data.supportingDocuments,
      remarks: data.remarks || '',
      priority: data.priority,
      status: 'submitted',
      approvalWorkflow: getApprovalWorkflow(data.netAmount),
      requestedBy: data.requestedBy,
      requestedByName: 'Site Engineer',
      requestedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockRequisitions.push(newRequisition);
    
    return HttpResponse.json({
      success: true,
      data: newRequisition,
      message: 'Requisition created successfully',
    });
  }),

  // Update requisition
  http.put('/api/payments/requisitions/:id', async ({ params, request }) => {
    const { id } = params;
    const data = await request.json() as Partial<PaymentRequisitionCreateInput>;
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    mockRequisitions[index] = {
      ...mockRequisitions[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    return HttpResponse.json({
      success: true,
      data: mockRequisitions[index],
    });
  }),

  // Submit requisition
  http.patch('/api/payments/requisitions/:id/submit', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    mockRequisitions[index].status = 'submitted';
    mockRequisitions[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockRequisitions[index],
    });
  }),

  // Approve requisition
  http.patch('/api/payments/requisitions/:id/approve', async ({ params, request }) => {
    const { id } = params;
    const { approverId, remarks } = await request.json() as { approverId: string; remarks?: string };
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    const requisition = mockRequisitions[index];
    
    // Find current pending stage
    const currentStage = requisition.approvalWorkflow.find(s => s.status === 'pending');
    if (currentStage) {
      currentStage.status = 'approved';
      currentStage.approverId = approverId;
      currentStage.approverName = 'Approver';
      currentStage.remarks = remarks || '';
      currentStage.approvedAt = new Date().toISOString();
    }
    
    // Check if all stages are approved
    const allApproved = requisition.approvalWorkflow.every(s => s.status === 'approved');
    if (allApproved) {
      requisition.status = 'approved';
      requisition.approvedAt = new Date().toISOString();
    } else {
      requisition.status = 'under_review';
    }
    
    requisition.updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: requisition,
    });
  }),

  // Reject requisition
  http.patch('/api/payments/requisitions/:id/reject', async ({ params, request }) => {
    const { id } = params;
    const { remarks } = await request.json() as { remarks: string };
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    mockRequisitions[index].status = 'rejected';
    
    // Mark current stage as rejected
    const currentStage = mockRequisitions[index].approvalWorkflow.find(s => s.status === 'pending');
    if (currentStage) {
      currentStage.status = 'rejected';
      currentStage.remarks = remarks;
    }
    
    mockRequisitions[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockRequisitions[index],
    });
  }),

  // Mark as paid
  http.patch('/api/payments/requisitions/:id/pay', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    mockRequisitions[index].status = 'paid';
    mockRequisitions[index].paidAt = new Date().toISOString();
    mockRequisitions[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockRequisitions[index],
    });
  }),

  // Delete requisition
  http.delete('/api/payments/requisitions/:id', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockRequisitions.findIndex((r: PaymentRequisition) => r.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Requisition not found' },
        { status: 404 }
      );
    }
    
    mockRequisitions.splice(index, 1);
    
    return HttpResponse.json({
      success: true,
      message: 'Requisition deleted successfully',
    });
  }),

  // Get approval matrix
  http.get('/api/payments/approval-matrix/:companyId', async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const matrix = [
      { id: 'am-001', role: 'site_engineer', thresholdAmount: 0, order: 1 },
      { id: 'am-002', role: 'project_manager', thresholdAmount: 100000, order: 2 },
      { id: 'am-003', role: 'finance_manager', thresholdAmount: 500000, order: 3 },
      { id: 'am-004', role: 'company_admin', thresholdAmount: 2000000, order: 4 },
    ];
    
    return HttpResponse.json({
      success: true,
      data: matrix,
    });
  }),
];
