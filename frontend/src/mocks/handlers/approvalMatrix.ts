import { http, HttpResponse } from 'msw';
import type {
  ApprovalRule,
  ApprovalWorkflow,
  ApprovalInstance,
  ApprovalHistory,
  ApprovalMatrixSummary,
  CreateWorkflowInput,
  CreateRuleInput,
  ApprovalActionInput,
  WorkflowType,
  ApprovalLevel,
} from '@/types/approvalMatrix';
import { format, subDays, subHours } from 'date-fns';

// Mock Approval Workflows
const mockWorkflows: ApprovalWorkflow[] = [
  {
    id: 'wf-001',
    name: 'Standard Payment Approval',
    workflowType: 'payment_requisition',
    description: 'Standard workflow for payment approvals based on amount thresholds',
    steps: [
      { level: 1, role: 'project_manager', isMandatory: true, canDelegate: true, slaHours: 24 },
      { level: 2, role: 'finance_manager', isMandatory: true, canDelegate: false, slaHours: 48 },
      { level: 3, role: 'company_admin', isMandatory: false, canDelegate: true, slaHours: 72 },
    ],
    isActive: true,
    applicableProjects: [],
    applicableDepartments: [],
    createdBy: 'admin-001',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'wf-002',
    name: 'High Value Payment Approval',
    workflowType: 'payment_requisition',
    description: 'Enhanced workflow for payments above ₹50 Lakhs',
    steps: [
      { level: 1, role: 'project_manager', isMandatory: true, canDelegate: false, slaHours: 12 },
      { level: 2, role: 'finance_manager', isMandatory: true, canDelegate: false, slaHours: 24 },
      { level: 3, role: 'company_admin', isMandatory: true, canDelegate: false, slaHours: 48 },
      { level: 4, role: 'super_admin', isMandatory: true, canDelegate: false, slaHours: 72 },
    ],
    isActive: true,
    applicableProjects: [],
    applicableDepartments: [],
    createdBy: 'admin-001',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-11-15T11:00:00Z',
  },
  {
    id: 'wf-003',
    name: 'Purchase Order Approval',
    workflowType: 'purchase_order',
    description: 'Workflow for purchase order approvals',
    steps: [
      { level: 1, role: 'site_engineer', isMandatory: true, canDelegate: true, slaHours: 12 },
      { level: 2, role: 'project_manager', isMandatory: true, canDelegate: false, slaHours: 24 },
      { level: 3, role: 'finance_manager', isMandatory: true, canDelegate: true, slaHours: 48 },
    ],
    isActive: true,
    applicableProjects: [],
    applicableDepartments: [],
    createdBy: 'admin-001',
    createdAt: '2024-03-10T11:00:00Z',
    updatedAt: '2024-10-20T16:00:00Z',
  },
  {
    id: 'wf-004',
    name: 'Budget Revision Approval',
    workflowType: 'budget_revision',
    description: 'Workflow for budget revision requests',
    steps: [
      { level: 1, role: 'project_manager', isMandatory: true, canDelegate: false, slaHours: 24 },
      { level: 2, role: 'finance_manager', isMandatory: true, canDelegate: false, slaHours: 48 },
      { level: 3, role: 'company_admin', isMandatory: true, canDelegate: false, slaHours: 72 },
    ],
    isActive: true,
    applicableProjects: [],
    applicableDepartments: [],
    createdBy: 'admin-001',
    createdAt: '2024-04-05T10:30:00Z',
    updatedAt: '2024-09-15T14:00:00Z',
  },
  {
    id: 'wf-005',
    name: 'Expense Claim Approval',
    workflowType: 'expense_claim',
    description: 'Workflow for employee expense claims',
    steps: [
      { level: 1, role: 'project_manager', isMandatory: true, canDelegate: true, slaHours: 24 },
      { level: 2, role: 'finance_manager', isMandatory: true, canDelegate: true, slaHours: 48 },
    ],
    isActive: true,
    applicableProjects: [],
    applicableDepartments: [],
    createdBy: 'admin-001',
    createdAt: '2024-05-20T09:00:00Z',
    updatedAt: '2024-08-10T10:00:00Z',
  },
];

// Mock Approval Rules
const mockRules: ApprovalRule[] = [
  {
    id: 'rule-001',
    workflowType: 'payment_requisition',
    minAmount: 0,
    maxAmount: 500000, // 5 Lakhs
    requiredApprovals: 1,
    approverRoles: ['project_manager'],
    isActive: true,
    priority: 1,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'rule-002',
    workflowType: 'payment_requisition',
    minAmount: 500000,
    maxAmount: 2500000, // 25 Lakhs
    requiredApprovals: 2,
    approverRoles: ['project_manager', 'finance_manager'],
    isActive: true,
    priority: 2,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'rule-003',
    workflowType: 'payment_requisition',
    minAmount: 2500000,
    maxAmount: 5000000, // 50 Lakhs
    requiredApprovals: 3,
    approverRoles: ['project_manager', 'finance_manager', 'company_admin'],
    isActive: true,
    priority: 3,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'rule-004',
    workflowType: 'payment_requisition',
    minAmount: 5000000,
    maxAmount: null, // Above 50 Lakhs
    requiredApprovals: 4,
    approverRoles: ['project_manager', 'finance_manager', 'company_admin', 'super_admin'],
    isActive: true,
    priority: 4,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'rule-005',
    workflowType: 'purchase_order',
    minAmount: 0,
    maxAmount: 1000000, // 10 Lakhs
    requiredApprovals: 2,
    approverRoles: ['site_engineer', 'project_manager'],
    isActive: true,
    priority: 1,
    createdAt: '2024-03-10T11:00:00Z',
    updatedAt: '2024-10-20T16:00:00Z',
  },
  {
    id: 'rule-006',
    workflowType: 'purchase_order',
    minAmount: 1000000,
    maxAmount: null,
    requiredApprovals: 3,
    approverRoles: ['site_engineer', 'project_manager', 'finance_manager'],
    isActive: true,
    priority: 2,
    createdAt: '2024-03-10T11:00:00Z',
    updatedAt: '2024-10-20T16:00:00Z',
  },
  {
    id: 'rule-007',
    workflowType: 'expense_claim',
    minAmount: 0,
    maxAmount: 50000, // 50K
    requiredApprovals: 1,
    approverRoles: ['project_manager'],
    isActive: true,
    priority: 1,
    createdAt: '2024-05-20T09:00:00Z',
    updatedAt: '2024-08-10T10:00:00Z',
  },
  {
    id: 'rule-008',
    workflowType: 'expense_claim',
    minAmount: 50000,
    maxAmount: null,
    requiredApprovals: 2,
    approverRoles: ['project_manager', 'finance_manager'],
    isActive: true,
    priority: 2,
    createdAt: '2024-05-20T09:00:00Z',
    updatedAt: '2024-08-10T10:00:00Z',
  },
];

// Mock Pending Approvals
const generateMockApprovals = (): ApprovalInstance[] => {
  const approvals: ApprovalInstance[] = [];
  const workflowTypes: WorkflowType[] = ['payment_requisition', 'purchase_order', 'expense_claim', 'budget_revision'];
  const statuses = ['pending', 'pending', 'pending', 'approved', 'rejected'] as const;
  
  for (let i = 0; i < 15; i++) {
    const workflowType = workflowTypes[i % workflowTypes.length];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const level = (Math.floor(Math.random() * 3) + 1) as ApprovalLevel;
    const amount = Math.floor(Math.random() * 10000000) + 100000;
    
    approvals.push({
      id: `approval-${i + 1}`,
      workflowId: `wf-00${(i % 5) + 1}`,
      documentType: workflowType,
      documentId: `doc-${i + 1}`,
      requestedBy: `user-${(i % 5) + 1}`,
      requestedAt: subHours(new Date(), Math.floor(Math.random() * 72)).toISOString(),
      currentLevel: level,
      status: status === 'pending' ? 'pending' : status,
      approvals: status !== 'pending' ? [
        {
          id: `appr-${i}-1`,
          level: 1,
          approverId: 'user-1',
          approverName: 'Project Manager',
          approverRole: 'project_manager',
          action: status,
          comments: status === 'approved' ? 'Approved as per budget' : 'Insufficient documentation',
          actedAt: subHours(new Date(), Math.floor(Math.random() * 24)).toISOString(),
        }
      ] : [],
      totalAmount: amount,
      projectId: `proj_00${(i % 3) + 1}`,
      department: ['Construction', 'Finance', 'Procurement', 'HR'][i % 4],
      priority: ['low', 'medium', 'high', 'urgent'][Math.floor(Math.random() * 4)] as 'low' | 'medium' | 'high' | 'urgent',
      dueDate: subDays(new Date(), -2).toISOString(),
      completedAt: status !== 'pending' ? subHours(new Date(), Math.floor(Math.random() * 12)).toISOString() : undefined,
    });
  }
  
  return approvals;
};

let mockApprovals = generateMockApprovals();

// Mock Approval History
const mockApprovalHistory: ApprovalHistory[] = [
  {
    id: 'hist-001',
    documentType: 'Payment Requisition',
    documentTitle: 'Vendor Payment - Cement Supplies',
    amount: 2500000,
    requestedBy: 'Site Engineer A',
    requestedAt: subDays(new Date(), 5).toISOString(),
    finalStatus: 'approved',
    completedAt: subDays(new Date(), 3).toISOString(),
    totalTime: 48,
    approvers: ['Project Manager', 'Finance Manager'],
  },
  {
    id: 'hist-002',
    documentType: 'Purchase Order',
    documentTitle: 'Steel Reinforcement Order',
    amount: 8500000,
    requestedBy: 'Site Engineer B',
    requestedAt: subDays(new Date(), 7).toISOString(),
    finalStatus: 'approved',
    completedAt: subDays(new Date(), 4).toISOString(),
    totalTime: 72,
    approvers: ['Site Engineer', 'Project Manager', 'Finance Manager'],
  },
  {
    id: 'hist-003',
    documentType: 'Expense Claim',
    documentTitle: 'Travel Expenses - Site Visit',
    amount: 15000,
    requestedBy: 'Project Manager',
    requestedAt: subDays(new Date(), 2).toISOString(),
    finalStatus: 'rejected',
    completedAt: subDays(new Date(), 1).toISOString(),
    totalTime: 24,
    approvers: ['Finance Manager'],
  },
  {
    id: 'hist-004',
    documentType: 'Budget Revision',
    documentTitle: 'Q1 2025 Budget Revision',
    amount: 50000000,
    requestedBy: 'Finance Manager',
    requestedAt: subDays(new Date(), 10).toISOString(),
    finalStatus: 'approved',
    completedAt: subDays(new Date(), 5).toISOString(),
    totalTime: 120,
    approvers: ['Project Manager', 'Finance Manager', 'Company Admin'],
  },
  {
    id: 'hist-005',
    documentType: 'Payment Requisition',
    documentTitle: 'Contractor Milestone Payment',
    amount: 15000000,
    requestedBy: 'Project Manager',
    requestedAt: subDays(new Date(), 3).toISOString(),
    finalStatus: 'approved',
    completedAt: subDays(new Date(), 1).toISOString(),
    totalTime: 48,
    approvers: ['Finance Manager', 'Company Admin', 'Director'],
  },
];

// MSW Handlers
export const approvalMatrixHandlers = [
  // Get Workflows
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows`, () => {
    return HttpResponse.json(mockWorkflows);
  }),

  // Get Workflow by ID
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows/:id`, ({ params }) => {
    const workflow = mockWorkflows.find(w => w.id === params.id);
    if (!workflow) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(workflow);
  }),

  // Create Workflow
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows`, async ({ request }) => {
    const data = await request.json() as CreateWorkflowInput;
    const newWorkflow: ApprovalWorkflow = {
      id: `wf-${Date.now()}`,
      ...data,
      steps: data.steps.map((step, idx) => ({ ...step, level: (idx + 1) as ApprovalLevel })),
      isActive: true,
      createdBy: 'current-user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockWorkflows.push(newWorkflow);
    return HttpResponse.json(newWorkflow, { status: 201 });
  }),

  // Update Workflow
  http.put(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows/:id`, async ({ params, request }) => {
    const data = await request.json() as Partial<ApprovalWorkflow>;
    const index = mockWorkflows.findIndex(w => w.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    mockWorkflows[index] = { ...mockWorkflows[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json(mockWorkflows[index]);
  }),

  // Delete Workflow
  http.delete(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows/:id`, ({ params }) => {
    const index = mockWorkflows.findIndex(w => w.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    mockWorkflows.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Toggle Workflow Status
  http.patch(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/workflows/:id/toggle`, ({ params }) => {
    const workflow = mockWorkflows.find(w => w.id === params.id);
    if (!workflow) {
      return new HttpResponse(null, { status: 404 });
    }
    workflow.isActive = !workflow.isActive;
    workflow.updatedAt = new Date().toISOString();
    return HttpResponse.json(workflow);
  }),

  // Get Rules
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/rules`, ({ request }) => {
    const url = new URL(request.url);
    const workflowType = url.searchParams.get('workflowType') as WorkflowType | null;
    
    let rules = [...mockRules];
    if (workflowType) {
      rules = rules.filter(r => r.workflowType === workflowType);
    }
    return HttpResponse.json(rules.sort((a, b) => a.priority - b.priority));
  }),

  // Create Rule
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/rules`, async ({ request }) => {
    const data = await request.json() as CreateRuleInput;
    const newRule: ApprovalRule = {
      id: `rule-${Date.now()}`,
      ...data,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockRules.push(newRule);
    return HttpResponse.json(newRule, { status: 201 });
  }),

  // Update Rule
  http.put(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/rules/:id`, async ({ params, request }) => {
    const data = await request.json() as Partial<ApprovalRule>;
    const index = mockRules.findIndex(r => r.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    mockRules[index] = { ...mockRules[index], ...data, updatedAt: new Date().toISOString() };
    return HttpResponse.json(mockRules[index]);
  }),

  // Delete Rule
  http.delete(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/rules/:id`, ({ params }) => {
    const index = mockRules.findIndex(r => r.id === params.id);
    if (index === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    mockRules.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Get Pending Approvals
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/approvals/pending`, ({ request }) => {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    
    let approvals = mockApprovals.filter(a => a.status === 'pending');
    if (userId) {
      approvals = approvals.filter(a => a.requestedBy !== userId);
    }
    return HttpResponse.json(approvals);
  }),

  // Get Approval History
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/approvals/history`, () => {
    return HttpResponse.json(mockApprovalHistory);
  }),

  // Get Approval Instance
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/approvals/:id`, ({ params }) => {
    const approval = mockApprovals.find(a => a.id === params.id);
    if (!approval) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(approval);
  }),

  // Submit for Approval
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/approvals/submit`, async ({ request }) => {
    const data = await request.json() as {
      workflowId: string;
      documentType: WorkflowType;
      documentId: string;
      totalAmount: number;
      projectId: string;
      department: string;
      priority?: 'low' | 'medium' | 'high' | 'urgent';
    };
    
    const newApproval: ApprovalInstance = {
      id: `approval-${Date.now()}`,
      ...data,
      priority: data.priority || 'medium',
      requestedBy: 'current-user',
      requestedAt: new Date().toISOString(),
      currentLevel: 1,
      status: 'pending',
      approvals: [],
      dueDate: subDays(new Date(), -2).toISOString(),
    };
    
    mockApprovals.push(newApproval);
    return HttpResponse.json(newApproval, { status: 201 });
  }),

  // Process Approval
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/approvals/:id/process`, async ({ params, request }) => {
    const data = await request.json() as ApprovalActionInput;
    const approval = mockApprovals.find(a => a.id === params.id);
    
    if (!approval) {
      return new HttpResponse(null, { status: 404 });
    }
    
    const newApproval: SingleApproval = {
      id: `appr-${Date.now()}`,
      level: approval.currentLevel,
      approverId: 'current-user',
      approverName: 'Current User',
      approverRole: 'project_manager',
      action: data.action,
      comments: data.comments,
      actedAt: new Date().toISOString(),
      delegatedFrom: data.delegateTo,
    };
    
    approval.approvals.push(newApproval);
    
    if (data.action === 'approve') {
      approval.currentLevel += 1;
      if (approval.currentLevel > 4) {
        approval.status = 'approved';
        approval.completedAt = new Date().toISOString();
      }
    } else if (data.action === 'reject') {
      approval.status = 'rejected';
      approval.completedAt = new Date().toISOString();
    } else if (data.action === 'delegate') {
      approval.status = 'delegated';
    }
    
    return HttpResponse.json(approval);
  }),

  // Get Summary
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/summary`, () => {
    const summary: ApprovalMatrixSummary = {
      totalWorkflows: mockWorkflows.length,
      activeWorkflows: mockWorkflows.filter(w => w.isActive).length,
      pendingApprovals: mockApprovals.filter(a => a.status === 'pending').length,
      averageApprovalTime: 36.5,
      escalationRate: 8.2,
      rulesByWorkflowType: {
        payment_requisition: mockRules.filter(r => r.workflowType === 'payment_requisition').length,
        purchase_order: mockRules.filter(r => r.workflowType === 'purchase_order').length,
        budget_revision: mockRules.filter(r => r.workflowType === 'budget_revision').length,
        contract_variation: mockRules.filter(r => r.workflowType === 'contract_variation').length,
        expense_claim: mockRules.filter(r => r.workflowType === 'expense_claim').length,
        advance_request: mockRules.filter(r => r.workflowType === 'advance_request').length,
      },
    };
    return HttpResponse.json(summary);
  }),

  // Validate Approval Requirements
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/approval-matrix/validate`, async ({ request }) => {
    const data = await request.json() as {
      workflowType: WorkflowType;
      amount: number;
      projectId: string;
    };
    
    const rule = mockRules.find(r => 
      r.workflowType === data.workflowType &&
      r.isActive &&
      data.amount >= r.minAmount &&
      (r.maxAmount === null || data.amount <= r.maxAmount)
    );
    
    if (!rule) {
      return HttpResponse.json({
        requiresApproval: false,
        requiredLevels: 0,
        estimatedTime: 0,
      });
    }
    
    const workflow = mockWorkflows.find(w => w.workflowType === data.workflowType && w.isActive);
    const estimatedTime = workflow?.steps
      .slice(0, rule.requiredApprovals)
      .reduce((sum, step) => sum + step.slaHours, 0) || 24;
    
    return HttpResponse.json({
      requiresApproval: true,
      requiredLevels: rule.requiredApprovals,
      applicableWorkflowId: workflow?.id,
      estimatedTime,
    });
  }),
];

import type { SingleApproval } from '@/types/approvalMatrix';
