import { apiClient } from "./client";
import type {
  ProjectHealthScore,
  ProjectHealthSummary,
  ProjectRisk,
  HealthAlert,
  HealthRecommendation,
  HealthTrend,
  HealthBenchmark,
  HealthScoreFilters,
  UpdateHealthScoreRequest,
  CreateRiskRequest,
  UpdateRiskRequest,
  BulkRiskActionRequest,
} from "@/types/projectHealth";

// Mock data for development
const mockHealthScores: ProjectHealthScore[] = [
  {
    id: "hs-1",
    projectId: "proj-1",
    projectName: "Sunrise Residency",
    overallScore: 82,
    previousScore: 78,
    scoreChange: 4,
    trendDirection: "improving",
    status: "good",
    lastUpdated: new Date().toISOString(),
    nextAssessmentDue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    dimensions: [
      {
        id: "dim-fin-1",
        name: "Financial Health",
        weight: 0.3,
        score: 88,
        status: "good",
        factors: [
          {
            id: "factor-1",
            name: "Budget Variance",
            score: 92,
            weight: 0.4,
            benchmark: 5,
            actual: 3.2,
            unit: "%",
          },
          {
            id: "factor-2",
            name: "Cash Flow Status",
            score: 85,
            weight: 0.35,
            benchmark: 100,
            actual: 95,
            unit: "days",
          },
          {
            id: "factor-3",
            name: "Escrow Balance Ratio",
            score: 87,
            weight: 0.25,
            benchmark: 70,
            actual: 72,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-sch-1",
        name: "Schedule Performance",
        weight: 0.25,
        score: 75,
        status: "fair",
        factors: [
          {
            id: "factor-4",
            name: "Schedule Variance",
            score: 70,
            weight: 0.5,
            benchmark: 0,
            actual: -5,
            unit: "%",
          },
          {
            id: "factor-5",
            name: "Milestone Achievement",
            score: 80,
            weight: 0.5,
            benchmark: 100,
            actual: 85,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-comp-1",
        name: "Compliance Status",
        weight: 0.2,
        score: 90,
        status: "excellent",
        factors: [
          {
            id: "factor-6",
            name: "RERA Compliance",
            score: 95,
            weight: 0.4,
            benchmark: 100,
            actual: 100,
            unit: "%",
          },
          {
            id: "factor-7",
            name: "Labour Law Compliance",
            score: 85,
            weight: 0.35,
            benchmark: 100,
            actual: 90,
            unit: "%",
          },
          {
            id: "factor-8",
            name: "Tax Compliance",
            score: 90,
            weight: 0.25,
            benchmark: 100,
            actual: 95,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-safe-1",
        name: "Safety Score",
        weight: 0.15,
        score: 78,
        status: "fair",
        factors: [
          {
            id: "factor-9",
            name: "Incident Rate",
            score: 75,
            weight: 0.5,
            benchmark: 0,
            actual: 2,
            unit: "per 1000",
          },
          {
            id: "factor-10",
            name: "Safety Training Completion",
            score: 82,
            weight: 0.3,
            benchmark: 100,
            actual: 88,
            unit: "%",
          },
          {
            id: "factor-11",
            name: "PPE Compliance",
            score: 77,
            weight: 0.2,
            benchmark: 100,
            actual: 85,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-res-1",
        name: "Resource Utilization",
        weight: 0.1,
        score: 85,
        status: "good",
        factors: [
          {
            id: "factor-12",
            name: "Worker Attendance",
            score: 87,
            weight: 0.4,
            benchmark: 90,
            actual: 86,
            unit: "%",
          },
          {
            id: "factor-13",
            name: "Equipment Utilization",
            score: 83,
            weight: 0.35,
            benchmark: 85,
            actual: 80,
            unit: "%",
          },
          {
            id: "factor-14",
            name: "Material Availability",
            score: 85,
            weight: 0.25,
            benchmark: 95,
            actual: 92,
            unit: "%",
          },
        ],
      },
    ],
    activeRisks: 3,
    criticalRisks: 0,
    recentAlerts: [
      {
        id: "alert-1",
        projectId: "proj-1",
        title: "Budget Variance Alert",
        description:
          "Civil works budget exceeded by 8%. Review and approve reallocation from contingency.",
        severity: "medium",
        category: "financial",
        triggeredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        suggestedAction: "Review cost allocation and approve budget transfer",
      },
    ],
    recommendations: [
      {
        id: "rec-1",
        projectId: "proj-1",
        title: "Accelerate Structural Work",
        description:
          "Current pace is 5% behind schedule. Deploy additional team to critical path activities.",
        priority: "medium",
        category: "schedule",
        potentialImpact: 8,
        effort: "medium",
        implementationTimeline: "2 weeks",
        relatedRisks: ["risk-1"],
      },
    ],
  },
  {
    id: "hs-2",
    projectId: "proj-2",
    projectName: "Green Valley Apartments",
    overallScore: 65,
    previousScore: 72,
    scoreChange: -7,
    trendDirection: "declining",
    status: "fair",
    lastUpdated: new Date().toISOString(),
    nextAssessmentDue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    dimensions: [
      {
        id: "dim-fin-2",
        name: "Financial Health",
        weight: 0.3,
        score: 58,
        status: "poor",
        factors: [
          {
            id: "factor-15",
            name: "Budget Variance",
            score: 52,
            weight: 0.4,
            benchmark: 5,
            actual: 12,
            unit: "%",
          },
          {
            id: "factor-16",
            name: "Cash Flow Status",
            score: 65,
            weight: 0.35,
            benchmark: 100,
            actual: 75,
            unit: "days",
          },
          {
            id: "factor-17",
            name: "Escrow Balance Ratio",
            score: 55,
            weight: 0.25,
            benchmark: 70,
            actual: 58,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-sch-2",
        name: "Schedule Performance",
        weight: 0.25,
        score: 70,
        status: "fair",
        factors: [
          {
            id: "factor-18",
            name: "Schedule Variance",
            score: 65,
            weight: 0.5,
            benchmark: 0,
            actual: -10,
            unit: "%",
          },
          {
            id: "factor-19",
            name: "Milestone Achievement",
            score: 75,
            weight: 0.5,
            benchmark: 100,
            actual: 78,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-comp-2",
        name: "Compliance Status",
        weight: 0.2,
        score: 78,
        status: "fair",
        factors: [
          {
            id: "factor-20",
            name: "RERA Compliance",
            score: 80,
            weight: 0.4,
            benchmark: 100,
            actual: 90,
            unit: "%",
          },
          {
            id: "factor-21",
            name: "Labour Law Compliance",
            score: 75,
            weight: 0.35,
            benchmark: 100,
            actual: 82,
            unit: "%",
          },
          {
            id: "factor-22",
            name: "Tax Compliance",
            score: 80,
            weight: 0.25,
            benchmark: 100,
            actual: 88,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-safe-2",
        name: "Safety Score",
        weight: 0.15,
        score: 62,
        status: "poor",
        factors: [
          {
            id: "factor-23",
            name: "Incident Rate",
            score: 58,
            weight: 0.5,
            benchmark: 0,
            actual: 4,
            unit: "per 1000",
          },
          {
            id: "factor-24",
            name: "Safety Training Completion",
            score: 68,
            weight: 0.3,
            benchmark: 100,
            actual: 75,
            unit: "%",
          },
          {
            id: "factor-25",
            name: "PPE Compliance",
            score: 60,
            weight: 0.2,
            benchmark: 100,
            actual: 72,
            unit: "%",
          },
        ],
      },
      {
        id: "dim-res-2",
        name: "Resource Utilization",
        weight: 0.1,
        score: 72,
        status: "fair",
        factors: [
          {
            id: "factor-26",
            name: "Worker Attendance",
            score: 75,
            weight: 0.4,
            benchmark: 90,
            actual: 78,
            unit: "%",
          },
          {
            id: "factor-27",
            name: "Equipment Utilization",
            score: 70,
            weight: 0.35,
            benchmark: 85,
            actual: 68,
            unit: "%",
          },
          {
            id: "factor-28",
            name: "Material Availability",
            score: 72,
            weight: 0.25,
            benchmark: 95,
            actual: 80,
            unit: "%",
          },
        ],
      },
    ],
    activeRisks: 5,
    criticalRisks: 1,
    recentAlerts: [
      {
        id: "alert-2",
        projectId: "proj-2",
        title: "Critical Budget Overrun",
        description:
          "Overall project budget overrun at 12%. Immediate action required.",
        severity: "high",
        category: "financial",
        triggeredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        suggestedAction: "Emergency cost control meeting scheduled",
      },
      {
        id: "alert-3",
        projectId: "proj-2",
        title: "Safety Incident Spike",
        description: "3 safety incidents reported in last 7 days.",
        severity: "high",
        category: "safety",
        triggeredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        suggestedAction: "Conduct emergency safety audit",
      },
    ],
    recommendations: [
      {
        id: "rec-2",
        projectId: "proj-2",
        title: "Urgent Cost Optimization",
        description:
          "Implement strict cost controls and renegotiate vendor contracts.",
        priority: "high",
        category: "financial",
        potentialImpact: 15,
        effort: "high",
        implementationTimeline: "1 month",
        relatedRisks: ["risk-3", "risk-4"],
      },
      {
        id: "rec-3",
        projectId: "proj-2",
        title: "Enhance Safety Protocols",
        description:
          "Mandatory safety training for all workers and stricter PPE enforcement.",
        priority: "critical",
        category: "safety",
        potentialImpact: 12,
        effort: "medium",
        implementationTimeline: "1 week",
        relatedRisks: ["risk-5"],
      },
    ],
  },
];

const mockRisks: ProjectRisk[] = [
  {
    id: "risk-1",
    projectId: "proj-1",
    title: "Delayed Material Delivery",
    description:
      "Steel reinforcement delivery delayed by 2 weeks affecting slab casting schedule",
    category: "schedule",
    severity: "medium",
    probability: 0.7,
    impact: 60,
    mitigationStatus: "mitigating",
    identifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    ownerId: "user-3",
    ownerName: "Site Engineer Kumar",
    mitigationPlan:
      "Sourced alternative supplier. Expedited delivery arranged.",
    relatedMetrics: ["factor-4", "factor-5"],
  },
  {
    id: "risk-2",
    projectId: "proj-1",
    title: "Monsoon Weather Impact",
    description: "Heavy rainfall affecting external work progress",
    category: "schedule",
    severity: "medium",
    probability: 0.8,
    impact: 40,
    mitigationStatus: "mitigating",
    identifiedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    ownerId: "user-2",
    ownerName: "Project Manager Sharma",
    mitigationPlan: "Shift focus to internal works during monsoon",
    relatedMetrics: ["factor-4"],
  },
  {
    id: "risk-3",
    projectId: "proj-2",
    title: "Escrow Balance Shortfall",
    description: "RERA escrow balance below required 70% of collections",
    category: "compliance",
    severity: "high",
    probability: 0.9,
    impact: 80,
    mitigationStatus: "mitigating",
    identifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    ownerId: "user-4",
    ownerName: "CA/Accountant Gupta",
    mitigationPlan: "Immediate transfer from operational account scheduled",
    relatedMetrics: ["factor-17"],
  },
  {
    id: "risk-4",
    projectId: "proj-2",
    title: "Critical Budget Overrun",
    description: "Cumulative cost overrun threatening project viability",
    category: "financial",
    severity: "critical",
    probability: 0.85,
    impact: 90,
    mitigationStatus: "assessing",
    identifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    ownerId: "user-2",
    ownerName: "Project Manager Sharma",
    mitigationPlan: "Cost audit in progress. Vendor renegotiation initiated.",
    relatedMetrics: ["factor-15", "factor-16"],
  },
  {
    id: "risk-5",
    projectId: "proj-2",
    title: "Worker Safety Concerns",
    description: "Multiple near-miss incidents indicating safety culture issues",
    category: "safety",
    severity: "high",
    probability: 0.75,
    impact: 70,
    mitigationStatus: "mitigating",
    identifiedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    ownerId: "user-3",
    ownerName: "Site Engineer Kumar",
    mitigationPlan: "Mandatory safety training. Daily toolbox talks.",
    relatedMetrics: ["factor-23", "factor-24"],
  },
];

export const projectHealthApi = {
  // Health Scores
  getProjectHealth: async (
    projectId: string
  ): Promise<ProjectHealthScore> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const health = mockHealthScores.find((h) => h.projectId === projectId);
    if (!health) throw new Error("Project health data not found");
    return health;
  },

  getAllHealthScores: async (
    filters?: HealthScoreFilters
  ): Promise<ProjectHealthScore[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    let result = [...mockHealthScores];

    if (filters?.projectIds) {
      result = result.filter((h) => filters.projectIds?.includes(h.projectId));
    }
    if (filters?.status) {
      result = result.filter((h) => filters.status?.includes(h.status));
    }

    return result;
  },

  getHealthSummary: async (): Promise<ProjectHealthSummary> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const totalProjects = mockHealthScores.length;
    const healthyProjects = mockHealthScores.filter(
      (h) => h.status === "excellent" || h.status === "good"
    ).length;
    const atRiskProjects = mockHealthScores.filter(
      (h) => h.status === "fair"
    ).length;
    const criticalProjects = mockHealthScores.filter(
      (h) => h.status === "poor" || h.status === "critical"
    ).length;

    const averageScore =
      mockHealthScores.reduce((sum, h) => sum + h.overallScore, 0) /
      totalProjects;
    const scoreChange =
      mockHealthScores.reduce((sum, h) => sum + h.scoreChange, 0) /
      totalProjects;

    const activeRisks = mockRisks.filter(
      (r) => r.mitigationStatus !== "mitigated"
    ).length;

    return {
      totalProjects,
      healthyProjects,
      atRiskProjects,
      criticalProjects,
      averageScore: Math.round(averageScore),
      scoreChange: Math.round(scoreChange * 10) / 10,
      activeRisks,
      openAlerts: mockHealthScores.reduce(
        (sum, h) => sum + h.recentAlerts.length,
        0
      ),
      trends: {
        improving: mockHealthScores.filter((h) => h.trendDirection === "improving")
          .length,
        stable: mockHealthScores.filter((h) => h.trendDirection === "stable")
          .length,
        declining: mockHealthScores.filter((h) => h.trendDirection === "declining")
          .length,
      },
      byCategory: {
        financial:
          mockHealthScores.reduce(
            (sum, h) =>
              sum +
              (h.dimensions.find((d) => d.name === "Financial Health")?.score ||
                0),
            0
          ) / totalProjects,
        schedule:
          mockHealthScores.reduce(
            (sum, h) =>
              sum +
              (h.dimensions.find((d) => d.name === "Schedule Performance")
                ?.score || 0),
            0
          ) / totalProjects,
        compliance:
          mockHealthScores.reduce(
            (sum, h) =>
              sum +
              (h.dimensions.find((d) => d.name === "Compliance Status")?.score ||
                0),
            0
          ) / totalProjects,
        safety:
          mockHealthScores.reduce(
            (sum, h) =>
              sum +
              (h.dimensions.find((d) => d.name === "Safety Score")?.score || 0),
            0
          ) / totalProjects,
        quality:
          mockHealthScores.reduce(
            (sum, h) =>
              sum +
              (h.dimensions.find((d) => d.name === "Quality Score")?.score || 0),
            0
          ) / totalProjects,
      },
      recentAlerts: mockHealthScores.flatMap((h) => h.recentAlerts).slice(0, 5),
      topRisks: mockRisks
        .filter((r) => r.severity === "critical" || r.severity === "high")
        .slice(0, 5),
    };
  },

  recalculateHealth: async (projectId: string): Promise<ProjectHealthScore> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const health = mockHealthScores.find((h) => h.projectId === projectId);
    if (!health) throw new Error("Project health data not found");

    // Simulate recalculation with slight variation
    const variation = (Math.random() - 0.5) * 5;
    return {
      ...health,
      overallScore: Math.min(100, Math.max(0, health.overallScore + variation)),
      lastUpdated: new Date().toISOString(),
    };
  },

  // Risks
  getRisks: async (projectId?: string): Promise<ProjectRisk[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (projectId) {
      return mockRisks.filter((r) => r.projectId === projectId);
    }
    return [...mockRisks];
  },

  createRisk: async (data: CreateRiskRequest): Promise<ProjectRisk> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const newRisk: ProjectRisk = {
      id: `risk-${Date.now()}`,
      ...data,
      mitigationStatus: "identified",
      identifiedAt: new Date().toISOString(),
      ownerName: "Pending Assignment",
      relatedMetrics: [],
    };
    mockRisks.push(newRisk);
    return newRisk;
  },

  updateRisk: async (
    id: string,
    data: UpdateRiskRequest
  ): Promise<ProjectRisk> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const index = mockRisks.findIndex((r) => r.id === id);
    if (index === -1) throw new Error("Risk not found");

    mockRisks[index] = { ...mockRisks[index], ...data };
    return mockRisks[index];
  },

  bulkUpdateRisks: async (data: BulkRiskActionRequest): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    for (const riskId of data.riskIds) {
      const risk = mockRisks.find((r) => r.id === riskId);
      if (risk) {
        switch (data.action) {
          case "acknowledge":
            risk.mitigationStatus = "assessing";
            break;
          case "mitigate":
            risk.mitigationStatus = "mitigating";
            break;
          case "accept":
            risk.mitigationStatus = "accepted";
            break;
          case "close":
            risk.mitigationStatus = "mitigated";
            risk.mitigatedAt = new Date().toISOString();
            break;
        }
      }
    }
  },

  // Trends
  getHealthTrends: async (
    projectId: string,
    days: number = 30
  ): Promise<HealthTrend[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const trends: HealthTrend[] = [];
    const baseHealth = mockHealthScores.find((h) => h.projectId === projectId);

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      trends.push({
        id: `trend-${i}`,
        projectId,
        date: date.toISOString().split("T")[0],
        overallScore: Math.round(
          (baseHealth?.overallScore || 75) + (Math.random() - 0.5) * 10
        ),
        dimensionScores: {
          financial: Math.round(70 + (Math.random() - 0.5) * 20),
          schedule: Math.round(75 + (Math.random() - 0.5) * 15),
          compliance: Math.round(85 + (Math.random() - 0.5) * 10),
          safety: Math.round(80 + (Math.random() - 0.5) * 15),
          quality: Math.round(78 + (Math.random() - 0.5) * 12),
        },
        riskCount: Math.floor(2 + Math.random() * 5),
      });
    }

    return trends;
  },

  // Alerts
  getAlerts: async (
    projectId?: string,
    acknowledged?: boolean
  ): Promise<HealthAlert[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    let alerts = mockHealthScores.flatMap((h) => h.recentAlerts);

    if (projectId) {
      alerts = alerts.filter((a) => a.projectId === projectId);
    }
    if (acknowledged !== undefined) {
      alerts = alerts.filter(
        (a) => (a.acknowledgedAt !== undefined) === acknowledged
      );
    }

    return alerts;
  },

  acknowledgeAlert: async (alertId: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    for (const health of mockHealthScores) {
      const alert = health.recentAlerts.find((a) => a.id === alertId);
      if (alert) {
        alert.acknowledgedAt = new Date().toISOString();
        break;
      }
    }
  },

  resolveAlert: async (alertId: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    for (const health of mockHealthScores) {
      const alert = health.recentAlerts.find((a) => a.id === alertId);
      if (alert) {
        alert.resolvedAt = new Date().toISOString();
        break;
      }
    }
  },

  // Recommendations
  getRecommendations: async (projectId?: string): Promise<HealthRecommendation[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    let recommendations = mockHealthScores.flatMap((h) => h.recommendations);

    if (projectId) {
      recommendations = recommendations.filter((r) => r.projectId === projectId);
    }

    return recommendations;
  },

  // Benchmarks
  getBenchmarks: async (): Promise<HealthBenchmark[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [
      {
        id: "bm-1",
        category: "financial",
        metricName: "Budget Variance",
        industryAverage: 8,
        industryBest: 2,
        companyAverage: 5,
        unit: "%",
      },
      {
        id: "bm-2",
        category: "schedule",
        metricName: "Schedule Variance",
        industryAverage: -7,
        industryBest: 0,
        companyAverage: -4,
        unit: "%",
      },
      {
        id: "bm-3",
        category: "safety",
        metricName: "Incident Rate",
        industryAverage: 3.5,
        industryBest: 0.5,
        companyAverage: 2.2,
        unit: "per 1000",
      },
      {
        id: "bm-4",
        category: "compliance",
        metricName: "RERA Compliance",
        industryAverage: 85,
        industryBest: 100,
        companyAverage: 92,
        unit: "%",
      },
    ];
  },
};
