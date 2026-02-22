import { http, HttpResponse } from 'msw';
import type { 
  ProjectBudget, 
  ProjectCostSummary, 
  CostTransaction, 
  VarianceAlert,
  BudgetRevision,
  CostTrend,
  BudgetCreateInput,
  CostTransactionInput,
  BudgetRevisionInput,
} from '@/types/costControl';
import { format, subMonths, subWeeks } from 'date-fns';

// Generate mock budget categories
const generateBudgetCategories = (totalBudget: number) => {
  const allocations = {
    materials: 0.35,
    labor: 0.25,
    contractor: 0.15,
    equipment: 0.08,
    overhead: 0.05,
    permits: 0.03,
    utilities: 0.02,
    contingency: 0.05,
    marketing: 0.01,
    financing: 0.01,
  };

  let id = 0;
  return Object.entries(allocations).map(([key, percentage]) => {
    const budgeted = Math.round(totalBudget * percentage);
    const variancePercent = (Math.random() * 20) - 5; // -5% to +15%
    const actual = Math.round(budgeted * (1 + variancePercent / 100));
    const committed = Math.round(actual * 0.3);
    const projected = Math.round(actual * 1.1);
    
    return {
      id: `cat-${id++}`,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      budgetedAmount: budgeted,
      actualAmount: actual,
      committedAmount: committed,
      projectedFinal: projected,
      variance: actual - budgeted,
      variancePercent: Math.round(variancePercent * 100) / 100,
      subCategories: [],
    };
  });
};

// Mock project budgets
const mockBudgets: ProjectBudget[] = [
  {
    id: 'budget-001',
    projectId: 'proj_001',
    projectName: 'Sunset Residences - Phase 1',
    totalBudget: 150000000, // 15 Crores
    budgetBreakdown: generateBudgetCategories(150000000),
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
    createdBy: 'admin-001',
    status: 'approved',
    revisionNumber: 1,
    notes: 'Initial approved budget for Phase 1 construction',
  },
  {
    id: 'budget-002',
    projectId: 'proj_002',
    projectName: 'Green Valley Commercial Complex',
    totalBudget: 450000000, // 45 Crores
    budgetBreakdown: generateBudgetCategories(450000000),
    createdAt: '2024-02-20T09:00:00Z',
    updatedAt: '2024-11-28T16:00:00Z',
    createdBy: 'admin-001',
    status: 'approved',
    revisionNumber: 2,
    notes: 'Revised budget after foundation work assessment',
  },
  {
    id: 'budget-003',
    projectId: 'proj_003',
    projectName: 'Skyline Tower - Tower A',
    totalBudget: 250000000, // 25 Crores
    budgetBreakdown: generateBudgetCategories(250000000),
    createdAt: '2024-03-10T11:00:00Z',
    updatedAt: '2024-12-10T10:00:00Z',
    createdBy: 'admin-001',
    status: 'approved',
    revisionNumber: 1,
    notes: 'Tower A construction budget',
  },
];

// Generate mock transactions
const generateMockTransactions = (projectId: string, count: number): CostTransaction[] => {
  const transactions: CostTransaction[] = [];
  const categories = ['Materials', 'Labor', 'Contractor', 'Equipment', 'Overhead'];
  const today = new Date();
  
  for (let i = 0; i < count; i++) {
    const date = subMonths(today, Math.floor(Math.random() * 6));
    const category = categories[Math.floor(Math.random() * categories.length)];
    const amount = Math.floor(Math.random() * 500000) + 50000;
    
    transactions.push({
      id: `txn-${projectId}-${i}`,
      projectId,
      budgetCategoryId: `cat-${categories.indexOf(category)}`,
      date: format(date, 'yyyy-MM-dd'),
      description: `${category} expense - Invoice #${1000 + i}`,
      amount,
      type: Math.random() > 0.3 ? 'actual' : 'committed',
      referenceType: ['invoice', 'payment', 'po'][Math.floor(Math.random() * 3)] as any,
      referenceId: `REF-${10000 + i}`,
      vendorName: ['ABC Suppliers', 'XYZ Contractors', 'BuildMart Ltd', 'Steel Corp'][Math.floor(Math.random() * 4)],
      approvedBy: 'finance-001',
      createdAt: format(date, "yyyy-MM-dd'T'HH:mm:ss'Z'"),
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const mockTransactions: CostTransaction[] = [
  ...generateMockTransactions('proj_001', 25),
  ...generateMockTransactions('proj_002', 40),
  ...generateMockTransactions('proj_003', 30),
];

// Generate variance alerts
const generateMockAlerts = (): VarianceAlert[] => {
  const alerts: VarianceAlert[] = [
    {
      id: 'alert-001',
      projectId: 'proj_001',
      projectName: 'Sunset Residences - Phase 1',
      categoryId: 'cat-1',
      categoryName: 'Materials',
      alertType: 'over_budget',
      severity: 'critical',
      message: 'Materials spending exceeds budget by 15%. Review procurement process.',
      budgetedAmount: 52500000,
      actualAmount: 60375000,
      variancePercent: 15,
      createdAt: format(subWeeks(new Date(), 2), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      isRead: false,
    },
    {
      id: 'alert-002',
      projectId: 'proj_002',
      projectName: 'Green Valley Commercial Complex',
      categoryId: 'cat-3',
      categoryName: 'Equipment',
      alertType: 'projected_overrun',
      severity: 'warning',
      message: 'Equipment costs projected to exceed budget by 8% by project completion.',
      budgetedAmount: 36000000,
      actualAmount: 27000000,
      variancePercent: 8,
      createdAt: format(subWeeks(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      isRead: false,
    },
    {
      id: 'alert-003',
      projectId: 'proj_001',
      projectName: 'Sunset Residences - Phase 1',
      categoryId: 'cat-5',
      categoryName: 'Overhead',
      alertType: 'approaching_limit',
      severity: 'info',
      message: 'Overhead costs at 85% of budget with 3 months remaining.',
      budgetedAmount: 7500000,
      actualAmount: 6375000,
      variancePercent: -2,
      createdAt: format(subWeeks(new Date(), 3), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      isRead: true,
      acknowledgedBy: 'manager-001',
      acknowledgedAt: format(subWeeks(new Date(), 3), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
    },
    {
      id: 'alert-004',
      projectId: 'proj_003',
      projectName: 'Skyline Tower - Tower A',
      categoryId: 'cat-2',
      categoryName: 'Labor',
      alertType: 'over_budget',
      severity: 'critical',
      message: 'Labor costs 12% over budget due to overtime requirements.',
      budgetedAmount: 62500000,
      actualAmount: 70000000,
      variancePercent: 12,
      createdAt: format(subWeeks(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      isRead: false,
    },
  ];
  
  return alerts;
};

let mockAlerts = generateMockAlerts();

// Generate cost trends
const generateCostTrends = (_projectId: string): CostTrend[] => {
  const trends: CostTrend[] = [];
  const today = new Date();
  let cumulativeActual = 0;
  let cumulativeBudgeted = 0;
  
  for (let i = 5; i >= 0; i--) {
    const month = subMonths(today, i);
    const budgeted = Math.floor(Math.random() * 5000000) + 3000000;
    const actual = Math.floor(budgeted * (0.8 + Math.random() * 0.4));
    const committed = Math.floor(actual * 0.3);
    
    cumulativeBudgeted += budgeted;
    cumulativeActual += actual;
    
    trends.push({
      period: format(month, 'MMM yyyy'),
      budgeted,
      actual,
      committed,
      cumulativeActual,
      cumulativeBudgeted,
    });
  }
  
  return trends;
};

// Generate project summaries
const generateProjectSummary = (budget: ProjectBudget): ProjectCostSummary => {
  const totalActual = budget.budgetBreakdown.reduce((sum, cat) => sum + cat.actualAmount, 0);
  const totalCommitted = budget.budgetBreakdown.reduce((sum, cat) => sum + cat.committedAmount, 0);
  const totalProjected = budget.budgetBreakdown.reduce((sum, cat) => sum + cat.projectedFinal, 0);
  const overallVariance = totalActual - budget.totalBudget;
  const overallVariancePercent = (overallVariance / budget.totalBudget) * 100;
  
  return {
    projectId: budget.projectId,
    projectName: budget.projectName,
    projectStatus: 'active',
    overallProgress: Math.floor(Math.random() * 30) + 40, // 40-70%
    totalBudget: budget.totalBudget,
    totalActual,
    totalCommitted,
    totalProjected,
    overallVariance,
    overallVariancePercent: Math.round(overallVariancePercent * 100) / 100,
    categorySummaries: budget.budgetBreakdown.map(cat => ({
      id: cat.id,
      name: cat.name,
      budgeted: cat.budgetedAmount,
      actual: cat.actualAmount,
      committed: cat.committedAmount,
      projected: cat.projectedFinal,
      variance: cat.variance,
      variancePercent: cat.variancePercent,
      status: cat.variancePercent > 10 ? 'over_budget' : cat.variancePercent > 5 ? 'at_risk' : 'on_track',
    })),
    activeAlerts: mockAlerts.filter(a => a.projectId === budget.projectId && !a.isRead).length,
    criticalAlerts: mockAlerts.filter(a => a.projectId === budget.projectId && a.severity === 'critical' && !a.isRead).length,
    lastUpdated: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
    budgetLastUpdated: budget.updatedAt,
  };
};

// MSW Handlers
export const costControlHandlers = [
  // Get Project Budget
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/projects/:projectId/budget`, ({ params }) => {
    const budget = mockBudgets.find(b => b.projectId === params.projectId);
    if (!budget) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(budget);
  }),

  // Create Budget
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/budgets`, async ({ request }) => {
    const data = await request.json() as BudgetCreateInput;
    const newBudget: ProjectBudget = {
      id: `budget-${Date.now()}`,
      projectId: data.projectId,
      projectName: 'New Project',
      totalBudget: data.totalBudget,
      budgetBreakdown: data.categories.map((cat, idx) => ({
        id: `cat-${idx}`,
        name: cat.name,
        budgetedAmount: cat.budgetedAmount,
        actualAmount: 0,
        committedAmount: 0,
        projectedFinal: cat.budgetedAmount,
        variance: 0,
        variancePercent: 0,
        subCategories: cat.subCategories?.map((sub, sidx) => ({
          id: `sub-${idx}-${sidx}`,
          name: sub.name,
          budgetedAmount: sub.budgetedAmount,
          actualAmount: 0,
          committedAmount: 0,
        })) || [],
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      status: 'draft',
      revisionNumber: 1,
      notes: data.notes,
    };
    mockBudgets.push(newBudget);
    return HttpResponse.json(newBudget, { status: 201 });
  }),

  // Get All Project Summaries
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/projects/summaries`, () => {
    const summaries = mockBudgets.map(generateProjectSummary);
    return HttpResponse.json(summaries);
  }),

  // Get Project Summary
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/projects/:projectId/summary`, ({ params }) => {
    const budget = mockBudgets.find(b => b.projectId === params.projectId);
    if (!budget) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(generateProjectSummary(budget));
  }),

  // Get Transactions
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/transactions`, ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    
    let transactions = [...mockTransactions];
    if (projectId) {
      transactions = transactions.filter(t => t.projectId === projectId);
    }
    
    return HttpResponse.json(transactions);
  }),

  // Create Transaction
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/transactions`, async ({ request }) => {
    const data = await request.json() as CostTransactionInput;
    const newTransaction: CostTransaction = {
      id: `txn-${Date.now()}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    mockTransactions.push(newTransaction);
    return HttpResponse.json(newTransaction, { status: 201 });
  }),

  // Get Alerts
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/alerts`, ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const severity = url.searchParams.get('severity');
    const unreadOnly = url.searchParams.get('unreadOnly') === 'true';
    
    let alerts = [...mockAlerts];
    
    if (projectId) {
      alerts = alerts.filter(a => a.projectId === projectId);
    }
    if (severity) {
      alerts = alerts.filter(a => a.severity === severity);
    }
    if (unreadOnly) {
      alerts = alerts.filter(a => !a.isRead);
    }
    
    return HttpResponse.json(alerts);
  }),

  // Get Alert Stats
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/alerts/stats`, () => {
    const stats = {
      total: mockAlerts.length,
      critical: mockAlerts.filter(a => a.severity === 'critical').length,
      warning: mockAlerts.filter(a => a.severity === 'warning').length,
      info: mockAlerts.filter(a => a.severity === 'info').length,
      unread: mockAlerts.filter(a => !a.isRead).length,
    };
    return HttpResponse.json(stats);
  }),

  // Acknowledge Alert
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/alerts/:alertId/acknowledge`, ({ params }) => {
    const alert = mockAlerts.find(a => a.id === params.alertId);
    if (!alert) {
      return new HttpResponse(null, { status: 404 });
    }
    alert.isRead = true;
    alert.acknowledgedBy = 'current-user';
    alert.acknowledgedAt = new Date().toISOString();
    return HttpResponse.json(alert);
  }),

  // Get Cost Trends
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/projects/:projectId/trends`, ({ params }) => {
    return HttpResponse.json(generateCostTrends(params.projectId as string));
  }),

  // Get Dashboard Data
  http.get(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/dashboard`, () => {
    const summaries = mockBudgets.map(generateProjectSummary);
    const totalBudget = summaries.reduce((sum, s) => sum + s.totalBudget, 0);
    const totalActual = summaries.reduce((sum, s) => sum + s.totalActual, 0);
    
    return HttpResponse.json({
      summaries,
      alerts: mockAlerts.filter(a => !a.isRead),
      totalBudget,
      totalActual,
      totalProjects: summaries.length,
      projectsOverBudget: summaries.filter(s => s.overallVariancePercent > 5).length,
    });
  }),

  // Revise Budget
  http.post(`${import.meta.env.VITE_API_URL || ''}/api/v1/cost-control/budgets/revise`, async ({ request }) => {
    const data = await request.json() as BudgetRevisionInput;
    const budget = mockBudgets.find(b => b.projectId === data.projectId);
    if (!budget) {
      return new HttpResponse(null, { status: 404 });
    }
    
    const revision: BudgetRevision = {
      id: `rev-${Date.now()}`,
      projectId: data.projectId,
      revisionNumber: budget.revisionNumber + 1,
      previousBudget: budget.totalBudget,
      newBudget: data.newTotalBudget,
      changeAmount: data.newTotalBudget - budget.totalBudget,
      changePercent: ((data.newTotalBudget - budget.totalBudget) / budget.totalBudget) * 100,
      reason: data.reason,
      approvedBy: 'admin-001',
      approvedAt: new Date().toISOString(),
      categoryChanges: data.categoryChanges.map(change => {
        const cat = budget.budgetBreakdown.find(c => c.id === change.categoryId);
        return {
          categoryId: change.categoryId,
          categoryName: cat?.name || 'Unknown',
          previousAmount: cat?.budgetedAmount || 0,
          newAmount: change.newAmount,
          changeAmount: change.newAmount - (cat?.budgetedAmount || 0),
        };
      }),
    };
    
    budget.totalBudget = data.newTotalBudget;
    budget.revisionNumber = revision.revisionNumber;
    budget.updatedAt = new Date().toISOString();
    
    return HttpResponse.json(revision);
  }),
];
