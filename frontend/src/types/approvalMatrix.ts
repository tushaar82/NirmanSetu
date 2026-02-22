/**
 * Approval Matrix Types
 * Configurable multi-level approval workflows for financial controls
 */

export type ApprovalLevel = 1 | 2 | 3 | 4;
export type ApprovalAction = 'approve' | 'reject' | 'send_back' | 'delegate';
export type WorkflowType = 
  | 'payment_requisition' 
  | 'purchase_order' 
  | 'budget_revision' 
  | 'contract_variation' 
  | 'expense_claim'
  | 'advance_request';

export interface ApprovalRule {
  id: string;
  workflowType: WorkflowType;
  minAmount: number;
  maxAmount: number | null; // null means no upper limit
  requiredApprovals: ApprovalLevel;
  approverRoles: string[]; // e.g., ['project_manager', 'finance_manager']
  isActive: boolean;
  department?: string;
  projectType?: string; // residential, commercial, mixed_use
  priority: number; // For ordering rules
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalStep {
  level: ApprovalLevel;
  role: string;
  isMandatory: boolean;
  canDelegate: boolean;
  delegationAllowedTo?: string[];
  slaHours: number; // Time limit for approval
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  workflowType: WorkflowType;
  description: string;
  steps: ApprovalStep[];
  isActive: boolean;
  applicableProjects?: string[]; // null means all projects
  applicableDepartments?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalInstance {
  id: string;
  workflowId: string;
  documentType: WorkflowType;
  documentId: string;
  requestedBy: string;
  requestedAt: string;
  currentLevel: ApprovalLevel;
  status: 'pending' | 'approved' | 'rejected' | 'delegated' | 'escalated';
  approvals: SingleApproval[];
  totalAmount: number;
  projectId: string;
  department: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  completedAt?: string;
}

export interface SingleApproval {
  id: string;
  level: ApprovalLevel;
  approverId: string;
  approverName: string;
  approverRole: string;
  action: ApprovalAction;
  comments?: string;
  actedAt: string;
  delegatedFrom?: string;
}

export interface ApprovalMatrixSummary {
  totalWorkflows: number;
  activeWorkflows: number;
  pendingApprovals: number;
  averageApprovalTime: number; // in hours
  escalationRate: number; // percentage
  rulesByWorkflowType: Record<WorkflowType, number>;
}

export interface ApprovalHistory {
  id: string;
  documentType: string;
  documentTitle: string;
  amount: number;
  requestedBy: string;
  requestedAt: string;
  finalStatus: 'approved' | 'rejected';
  completedAt: string;
  totalTime: number; // in hours
  approvers: string[];
}

export interface CreateWorkflowInput {
  name: string;
  workflowType: WorkflowType;
  description: string;
  steps: Omit<ApprovalStep, 'level'>[]; // Level will be auto-assigned
  applicableProjects?: string[];
  applicableDepartments?: string[];
}

export interface CreateRuleInput {
  workflowType: WorkflowType;
  minAmount: number;
  maxAmount: number | null;
  requiredApprovals: ApprovalLevel;
  approverRoles: string[];
  department?: string;
  projectType?: string;
  priority: number;
}

export interface ApprovalActionInput {
  action: ApprovalAction;
  comments?: string;
  delegateTo?: string; // User ID for delegation
}

// Utility functions
export const getWorkflowTypeLabel = (type: WorkflowType): string => {
  const labels: Record<WorkflowType, string> = {
    payment_requisition: 'Payment Requisition',
    purchase_order: 'Purchase Order',
    budget_revision: 'Budget Revision',
    contract_variation: 'Contract Variation',
    expense_claim: 'Expense Claim',
    advance_request: 'Advance Request',
  };
  return labels[type];
};

export const getApprovalLevelLabel = (level: ApprovalLevel): string => {
  const labels: Record<ApprovalLevel, string> = {
    1: 'Level 1 (Project Manager)',
    2: 'Level 2 (Finance Manager)',
    3: 'Level 3 (Director)',
    4: 'Level 4 (CEO/MD)',
  };
  return labels[level];
};

export const getRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    project_manager: 'Project Manager',
    site_engineer: 'Site Engineer',
    finance_manager: 'Finance Manager',
    compliance_officer: 'Compliance Officer',
    company_admin: 'Company Admin',
    super_admin: 'Super Admin',
    contractor: 'Contractor',
    viewer: 'Viewer',
  };
  return labels[role] || role;
};

export const formatAmountRange = (min: number, max: number | null): string => {
  const format = (n: number) => `₹${(n / 100000).toFixed(2)}L`;
  if (max === null) return `Above ${format(min)}`;
  return `${format(min)} - ${format(max)}`;
};
