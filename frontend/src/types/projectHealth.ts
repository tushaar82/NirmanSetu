// Project Health Score Types

export type HealthScoreLevel = "excellent" | "good" | "fair" | "poor" | "critical";

export type RiskSeverity = "low" | "medium" | "high" | "critical";

export type RiskCategory =
  | "financial"
  | "schedule"
  | "compliance"
  | "safety"
  | "quality"
  | "resource"
  | "legal"
  | "environmental";

export type TrendDirection = "improving" | "stable" | "declining";

export interface HealthDimension {
  id: string;
  name: string;
  weight: number; // Weightage in overall score (0-1)
  score: number; // 0-100
  status: HealthScoreLevel;
  factors: HealthFactor[];
}

export interface HealthFactor {
  id: string;
  name: string;
  score: number; // 0-100
  weight: number; // Weight within this dimension (0-1)
  benchmark: number;
  actual: number;
  unit: string;
}

export interface ProjectRisk {
  id: string;
  projectId: string;
  title: string;
  description: string;
  category: RiskCategory;
  severity: RiskSeverity;
  probability: number; // 0-1
  impact: number; // 0-100
  mitigationStatus:
    | "identified"
    | "assessing"
    | "mitigating"
    | "mitigated"
    | "accepted";
  identifiedAt: string;
  mitigatedAt?: string;
  ownerId: string;
  ownerName: string;
  mitigationPlan?: string;
  contingencyPlan?: string;
  relatedMetrics: string[]; // IDs of related health factors
}

export interface ProjectHealthScore {
  id: string;
  projectId: string;
  projectName: string;
  overallScore: number; // 0-100
  previousScore: number;
  scoreChange: number;
  trendDirection: TrendDirection;
  status: HealthScoreLevel;
  lastUpdated: string;
  nextAssessmentDue: string;
  dimensions: HealthDimension[];
  activeRisks: number;
  criticalRisks: number;
  recentAlerts: HealthAlert[];
  recommendations: HealthRecommendation[];
}

export interface HealthAlert {
  id: string;
  projectId: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  category: RiskCategory;
  triggeredAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  relatedRiskId?: string;
  metricId?: string;
  suggestedAction?: string;
}

export interface HealthRecommendation {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: RiskSeverity;
  category: RiskCategory;
  potentialImpact: number; // Score improvement if implemented
  effort: "low" | "medium" | "high";
  estimatedCost?: number;
  implementationTimeline: string;
  relatedRisks: string[];
}

export interface HealthTrend {
  id: string;
  projectId: string;
  date: string;
  overallScore: number;
  dimensionScores: Record<string, number>;
  riskCount: number;
}

export interface HealthBenchmark {
  id: string;
  category: RiskCategory;
  metricName: string;
  industryAverage: number;
  industryBest: number;
  companyAverage: number;
  unit: string;
}

// Health Score Configuration
export interface HealthScoreConfig {
  dimensionWeights: Record<string, number>;
  thresholds: {
    excellent: number; // >= this value
    good: number; // >= this value
    fair: number; // >= this value
    poor: number; // >= this value
    // < poor = critical
  };
  assessmentFrequency: "daily" | "weekly" | "biweekly" | "monthly";
  autoAlerts: boolean;
  alertThresholds: {
    critical: number; // Score below this triggers critical alert
    warning: number; // Score below this triggers warning
  };
}

// Project Health Summary for Dashboard
export interface ProjectHealthSummary {
  totalProjects: number;
  healthyProjects: number;
  atRiskProjects: number;
  criticalProjects: number;
  averageScore: number;
  scoreChange: number;
  activeRisks: number;
  openAlerts: number;
  trends: {
    improving: number;
    stable: number;
    declining: number;
  };
  byCategory: {
    financial: number;
    schedule: number;
    compliance: number;
    safety: number;
    quality: number;
  };
  recentAlerts: HealthAlert[];
  topRisks: ProjectRisk[];
}

// API Request/Response Types
export interface HealthScoreFilters {
  projectIds?: string[];
  status?: HealthScoreLevel[];
  categories?: RiskCategory[];
  severity?: RiskSeverity[];
  dateRange?: { start: string; end: string };
}

export interface UpdateHealthScoreRequest {
  dimensionScores?: Record<string, number>;
  notes?: string;
}

export interface CreateRiskRequest {
  projectId: string;
  title: string;
  description: string;
  category: RiskCategory;
  severity: RiskSeverity;
  probability: number;
  impact: number;
  mitigationPlan?: string;
  ownerId: string;
}

export interface UpdateRiskRequest {
  title?: string;
  description?: string;
  severity?: RiskSeverity;
  probability?: number;
  impact?: number;
  mitigationStatus?: ProjectRisk["mitigationStatus"];
  mitigationPlan?: string;
  contingencyPlan?: string;
  ownerId?: string;
}

export interface BulkRiskActionRequest {
  riskIds: string[];
  action: "acknowledge" | "mitigate" | "accept" | "close";
  comment?: string;
}
