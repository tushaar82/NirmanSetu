// Project Cost Control & Variance Tracking Types

export interface ProjectBudget {
  id: string;
  projectId: string;
  projectName: string;
  totalBudget: number;
  budgetBreakdown: BudgetCategory[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  status: 'draft' | 'approved' | 'revised';
  revisionNumber: number;
  notes?: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  budgetedAmount: number;
  actualAmount: number;
  committedAmount: number;
  projectedFinal: number;
  variance: number;
  variancePercent: number;
  subCategories?: BudgetSubCategory[];
}

export interface BudgetSubCategory {
  id: string;
  name: string;
  budgetedAmount: number;
  actualAmount: number;
  committedAmount: number;
}

export interface CostTransaction {
  id: string;
  projectId: string;
  budgetCategoryId: string;
  date: string;
  description: string;
  amount: number;
  type: 'actual' | 'committed' | 'projected';
  referenceType: 'invoice' | 'payment' | 'po' | 'estimate' | 'manual';
  referenceId?: string;
  vendorName?: string;
  approvedBy?: string;
  attachments?: string[];
  createdAt: string;
}

export interface VarianceAlert {
  id: string;
  projectId: string;
  projectName: string;
  categoryId: string;
  categoryName: string;
  alertType: 'over_budget' | 'projected_overrun' | 'commitment_exceeded' | 'approaching_limit';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  budgetedAmount: number;
  actualAmount: number;
  variancePercent: number;
  createdAt: string;
  isRead: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface ProjectCostSummary {
  projectId: string;
  projectName: string;
  projectStatus: 'planning' | 'active' | 'on_hold' | 'completed';
  overallProgress: number; // 0-100
  
  // Budget Summary
  totalBudget: number;
  totalActual: number;
  totalCommitted: number;
  totalProjected: number;
  
  // Variance
  overallVariance: number;
  overallVariancePercent: number;
  
  // Breakdown
  categorySummaries: CategorySummary[];
  
  // Alerts
  activeAlerts: number;
  criticalAlerts: number;
  
  // Time-based
  lastUpdated: string;
  budgetLastUpdated: string;
}

export interface CategorySummary {
  id: string;
  name: string;
  budgeted: number;
  actual: number;
  committed: number;
  projected: number;
  variance: number;
  variancePercent: number;
  status: 'on_track' | 'at_risk' | 'over_budget';
}

export interface CostTrend {
  period: string; // Month/Week
  budgeted: number;
  actual: number;
  committed: number;
  cumulativeActual: number;
  cumulativeBudgeted: number;
}

export interface BudgetRevision {
  id: string;
  projectId: string;
  revisionNumber: number;
  previousBudget: number;
  newBudget: number;
  changeAmount: number;
  changePercent: number;
  reason: string;
  approvedBy: string;
  approvedAt: string;
  categoryChanges: CategoryChange[];
}

export interface CategoryChange {
  categoryId: string;
  categoryName: string;
  previousAmount: number;
  newAmount: number;
  changeAmount: number;
}

// Form Input Types
export interface BudgetCreateInput {
  projectId: string;
  totalBudget: number;
  categories: BudgetCategoryInput[];
  notes?: string;
}

export interface BudgetCategoryInput {
  name: string;
  budgetedAmount: number;
  subCategories?: BudgetSubCategoryInput[];
}

export interface BudgetSubCategoryInput {
  name: string;
  budgetedAmount: number;
}

export interface CostTransactionInput {
  projectId: string;
  budgetCategoryId: string;
  date: string;
  description: string;
  amount: number;
  type: 'actual' | 'committed' | 'projected';
  referenceType: 'invoice' | 'payment' | 'po' | 'estimate' | 'manual';
  referenceId?: string;
  vendorName?: string;
}

export interface BudgetRevisionInput {
  projectId: string;
  newTotalBudget: number;
  categoryChanges: CategoryChangeInput[];
  reason: string;
}

export interface CategoryChangeInput {
  categoryId: string;
  newAmount: number;
}

// Filter Types
export interface CostTransactionFilters {
  projectId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  type?: 'actual' | 'committed' | 'projected';
  minAmount?: number;
  maxAmount?: number;
}

// Standard Budget Categories for Construction Projects
export const STANDARD_BUDGET_CATEGORIES = [
  { id: 'land', name: 'Land & Site Development', icon: 'MapPin' },
  { id: 'materials', name: 'Materials', icon: 'Package' },
  { id: 'labor', name: 'Labor & Wages', icon: 'Users' },
  { id: 'contractor', name: 'Contractor Payments', icon: 'HardHat' },
  { id: 'equipment', name: 'Equipment & Machinery', icon: 'Truck' },
  { id: 'overhead', name: 'Overhead & Administration', icon: 'Building' },
  { id: 'permits', name: 'Permits & Legal', icon: 'FileText' },
  { id: 'utilities', name: 'Utilities & Services', icon: 'Zap' },
  { id: 'contingency', name: 'Contingency', icon: 'Shield' },
  { id: 'marketing', name: 'Marketing & Sales', icon: 'TrendingUp' },
  { id: 'financing', name: 'Financing Costs', icon: 'DollarSign' },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal' },
] as const;

// Alert Thresholds
export const VARIANCE_ALERT_THRESHOLDS = {
  critical: 10, // >10% over budget = critical
  warning: 5,   // >5% over budget = warning
  info: 0,      // Within budget but committed > 90% = info
};

// Helper Functions
export const calculateVariance = (budgeted: number, actual: number): number => {
  return actual - budgeted;
};

export const calculateVariancePercent = (budgeted: number, actual: number): number => {
  if (budgeted === 0) return actual > 0 ? 100 : 0;
  return Math.round(((actual - budgeted) / budgeted) * 100 * 100) / 100;
};

export const getVarianceStatus = (variancePercent: number): 'on_track' | 'at_risk' | 'over_budget' => {
  if (variancePercent > VARIANCE_ALERT_THRESHOLDS.critical) return 'over_budget';
  if (variancePercent > VARIANCE_ALERT_THRESHOLDS.warning) return 'at_risk';
  return 'on_track';
};

export const getVarianceColor = (variancePercent: number): string => {
  if (variancePercent > VARIANCE_ALERT_THRESHOLDS.critical) return 'text-red-600 bg-red-50';
  if (variancePercent > VARIANCE_ALERT_THRESHOLDS.warning) return 'text-orange-600 bg-orange-50';
  if (variancePercent < 0) return 'text-green-600 bg-green-50'; // Under budget
  return 'text-blue-600 bg-blue-50';
};

export const formatCurrency = (amount: number): string => {
  if (amount >= 10000000) { // 1 Crore
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) { // 1 Lakh
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatCurrencyFull = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
};
