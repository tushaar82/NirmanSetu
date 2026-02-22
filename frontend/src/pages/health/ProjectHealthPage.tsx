import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { projectHealthApi } from "@/api/projectHealth.api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Shield,
  DollarSign,
  Clock,
  Users,
  Target,
  ChevronRight,
  Lightbulb,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ProjectHealthScore,
  HealthDimension,
  ProjectRisk,
  HealthAlert,
  HealthRecommendation,
  HealthScoreLevel,
  RiskSeverity,
  TrendDirection,
} from "@/types/projectHealth";

const getScoreColor = (score: number) => {
  if (score >= 90) return "text-emerald-600";
  if (score >= 80) return "text-blue-600";
  if (score >= 70) return "text-yellow-600";
  if (score >= 50) return "text-orange-600";
  return "text-red-600";
};

const getScoreBg = (score: number) => {
  if (score >= 90) return "bg-emerald-50 border-emerald-200";
  if (score >= 80) return "bg-blue-50 border-blue-200";
  if (score >= 70) return "bg-yellow-50 border-yellow-200";
  if (score >= 50) return "bg-orange-50 border-orange-200";
  return "bg-red-50 border-red-200";
};

const getStatusBadge = (status: HealthScoreLevel) => {
  switch (status) {
    case "excellent":
      return <Badge className="bg-emerald-500">Excellent</Badge>;
    case "good":
      return <Badge className="bg-blue-500">Good</Badge>;
    case "fair":
      return <Badge className="bg-yellow-500">Fair</Badge>;
    case "poor":
      return <Badge className="bg-orange-500">Poor</Badge>;
    case "critical":
      return <Badge className="bg-red-500">Critical</Badge>;
  }
};

const getTrendBadge = (trend: TrendDirection) => {
  switch (trend) {
    case "improving":
      return (
        <Badge variant="outline" className="text-emerald-600">
          <TrendingUp className="w-3 h-3 mr-1" />
          Improving
        </Badge>
      );
    case "declining":
      return (
        <Badge variant="outline" className="text-red-600">
          <TrendingDown className="w-3 h-3 mr-1" />
          Declining
        </Badge>
      );
    case "stable":
      return (
        <Badge variant="outline" className="text-slate-600">
          Stable
        </Badge>
      );
  }
};

const getSeverityBadge = (severity: RiskSeverity) => {
  switch (severity) {
    case "low":
      return <Badge variant="outline">Low</Badge>;
    case "medium":
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
          Medium
        </Badge>
      );
    case "high":
      return (
        <Badge variant="outline" className="bg-orange-50 text-orange-700">
          <AlertTriangle className="w-3 h-3 mr-1" />
          High
        </Badge>
      );
    case "critical":
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700">
          <AlertCircle className="w-3 h-3 mr-1" />
          Critical
        </Badge>
      );
  }
};

export function ProjectHealthPage() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("proj-1");
  const [activeTab, setActiveTab] = useState("overview");

  const { data: healthData, isLoading: healthLoading } = useQuery({
    queryKey: ["project-health", selectedProjectId],
    queryFn: () => projectHealthApi.getProjectHealth(selectedProjectId),
  });

  const { data: risks, isLoading: risksLoading } = useQuery({
    queryKey: ["project-risks", selectedProjectId],
    queryFn: () => projectHealthApi.getRisks(selectedProjectId),
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["health-alerts", selectedProjectId],
    queryFn: () => projectHealthApi.getAlerts(selectedProjectId),
  });

  const { data: recommendations, isLoading: recsLoading } = useQuery({
    queryKey: ["health-recommendations", selectedProjectId],
    queryFn: () => projectHealthApi.getRecommendations(selectedProjectId),
  });

  const handleRefresh = () => {
    projectHealthApi.recalculateHealth(selectedProjectId);
  };

  if (healthLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Project Health Dashboard</h1>
            <p className="text-muted-foreground">
              Real-time health monitoring and risk analysis
            </p>
          </div>
          <div className="h-10 w-40 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-slate-200 rounded-lg" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Project Health Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time health monitoring and risk analysis
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={selectedProjectId}
            onValueChange={setSelectedProjectId}
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="proj-1">Sunrise Residency</SelectItem>
              <SelectItem value="proj-2">Green Valley Apartments</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {healthData && (
        <>
          {/* Overall Health Score */}
          <Card className={cn("border-2", getScoreBg(healthData.overallScore))}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Score Circle */}
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-slate-200"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${healthData.overallScore * 2.83} 283`}
                      className={getScoreColor(healthData.overallScore)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={cn(
                        "text-3xl font-bold",
                        getScoreColor(healthData.overallScore)
                      )}
                    >
                      {Math.round(healthData.overallScore)}
                    </span>
                    <span className="text-xs text-muted-foreground">/100</span>
                  </div>
                </div>

                {/* Score Details */}
                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                    <h2 className="text-xl font-semibold">
                      {healthData.projectName}
                    </h2>
                    {getStatusBadge(healthData.status)}
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                    {getTrendBadge(healthData.trendDirection)}
                    <span className="text-sm text-muted-foreground">
                      {healthData.scoreChange > 0 ? "+" : ""}
                      {healthData.scoreChange} from last assessment
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Active Risks</p>
                      <p className="font-semibold text-lg">
                        {healthData.activeRisks}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Critical Risks</p>
                      <p
                        className={cn(
                          "font-semibold text-lg",
                          healthData.criticalRisks > 0
                            ? "text-red-600"
                            : "text-emerald-600"
                        )}
                      >
                        {healthData.criticalRisks}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Last Updated</p>
                      <p className="font-medium">
                        {new Date(healthData.lastUpdated).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="risks">
                Risks ({healthData.activeRisks})
              </TabsTrigger>
              <TabsTrigger value="alerts">
                Alerts ({alerts?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="recommendations">
                Recommendations ({recommendations?.length || 0})
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              {/* Dimension Scores */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Health Dimensions
                  </CardTitle>
                  <CardDescription>
                    Detailed breakdown of health scores by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {healthData.dimensions.map((dimension) => (
                      <DimensionScoreRow
                        key={dimension.id}
                        dimension={dimension}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Alerts Preview */}
              {healthData.recentAlerts.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Bell className="w-4 h-4" />
                      Recent Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {healthData.recentAlerts.slice(0, 3).map((alert) => (
                        <div
                          key={alert.id}
                          className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg"
                        >
                          <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-medium text-sm">{alert.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {alert.description}
                            </p>
                          </div>
                          {getSeverityBadge(alert.severity)}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Risks Tab */}
            <TabsContent value="risks">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Active Risks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {risksLoading ? (
                    <div className="text-center py-8">Loading risks...</div>
                  ) : risks?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
                      <p>No active risks</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Risk</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Severity</TableHead>
                          <TableHead>Probability</TableHead>
                          <TableHead>Impact</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Owner</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {risks?.map((risk) => (
                          <TableRow key={risk.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{risk.title}</p>
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {risk.description}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">
                              {risk.category}
                            </TableCell>
                            <TableCell>
                              {getSeverityBadge(risk.severity)}
                            </TableCell>
                            <TableCell>{Math.round(risk.probability * 100)}%</TableCell>
                            <TableCell>{risk.impact}/100</TableCell>
                            <TableCell className="capitalize">
                              {risk.mitigationStatus.replace(/_/g, " ")}
                            </TableCell>
                            <TableCell>{risk.ownerName}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Alerts Tab */}
            <TabsContent value="alerts">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Health Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {alertsLoading ? (
                    <div className="text-center py-8">Loading alerts...</div>
                  ) : alerts?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
                      <p>No active alerts</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {alerts?.map((alert) => (
                        <div
                          key={alert.id}
                          className={cn(
                            "p-4 rounded-lg border",
                            alert.severity === "critical" &&
                              "bg-red-50 border-red-200",
                            alert.severity === "high" &&
                              "bg-orange-50 border-orange-200",
                            alert.severity === "medium" &&
                              "bg-yellow-50 border-yellow-200",
                            alert.severity === "low" && "bg-slate-50 border-slate-200"
                          )}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {getSeverityBadge(alert.severity)}
                                <span className="text-xs text-muted-foreground capitalize">
                                  {alert.category}
                                </span>
                              </div>
                              <h4 className="font-medium">{alert.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1">
                                {alert.description}
                              </p>
                              {alert.suggestedAction && (
                                <div className="mt-2 flex items-center gap-2 text-sm text-blue-600">
                                  <Lightbulb className="w-4 h-4" />
                                  {alert.suggestedAction}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">
                                {new Date(alert.triggeredAt).toLocaleDateString(
                                  "en-IN"
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Recommendations Tab */}
            <TabsContent value="recommendations">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Smart Recommendations
                  </CardTitle>
                  <CardDescription>
                    AI-powered suggestions to improve project health
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recsLoading ? (
                    <div className="text-center py-8">Loading...</div>
                  ) : recommendations?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
                      <p>No recommendations at this time</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recommendations?.map((rec) => (
                        <div
                          key={rec.id}
                          className="p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {getSeverityBadge(rec.priority)}
                                <Badge variant="outline" className="capitalize">
                                  {rec.category}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className="text-blue-600"
                                >
                                  +{rec.potentialImpact} pts
                                </Badge>
                              </div>
                              <h4 className="font-medium">{rec.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1">
                                {rec.description}
                              </p>
                              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {rec.implementationTimeline}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Target className="w-3 h-3" />
                                  Effort: {rec.effort}
                                </span>
                              </div>
                            </div>
                            <Button variant="ghost" size="icon">
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}

// Dimension Score Row Component
function DimensionScoreRow({ dimension }: { dimension: HealthDimension }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Icon based on dimension */}
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            dimension.score >= 80
              ? "bg-emerald-100 text-emerald-600"
              : dimension.score >= 60
              ? "bg-yellow-100 text-yellow-600"
              : "bg-red-100 text-red-600"
          )}
        >
          {dimension.name.includes("Financial") && <DollarSign className="w-5 h-5" />}
          {dimension.name.includes("Schedule") && <Clock className="w-5 h-5" />}
          {dimension.name.includes("Compliance") && <Shield className="w-5 h-5" />}
          {dimension.name.includes("Safety") && <AlertTriangle className="w-5 h-5" />}
          {dimension.name.includes("Resource") && <Users className="w-5 h-5" />}
        </div>

        {/* Info */}
        <div className="flex-1 text-left">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">{dimension.name}</h4>
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "text-lg font-bold",
                  getScoreColor(dimension.score)
                )}
              >
                {Math.round(dimension.score)}
              </span>
              {getStatusBadge(dimension.status)}
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Weight: {Math.round(dimension.weight * 100)}%</span>
              <span>
                {dimension.factors.filter((f) => f.score >= 80).length} of{" "}
                {dimension.factors.length} factors healthy
              </span>
            </div>
            <Progress value={dimension.score} className="h-2" />
          </div>
        </div>
      </button>

      {/* Expanded Factors */}
      {expanded && (
        <div className="px-4 pb-4 bg-slate-50/50">
          <div className="pt-3 border-t space-y-2">
            {dimension.factors.map((factor) => (
              <div key={factor.id} className="flex items-center gap-3 py-2">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{factor.name}</span>
                    <span className="text-sm font-medium">
                      {factor.actual} {factor.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                    <span>Target: {factor.benchmark}</span>
                    <span
                      className={cn(
                        factor.score >= 80
                          ? "text-emerald-600"
                          : factor.score >= 60
                          ? "text-yellow-600"
                          : "text-red-600"
                      )}
                    >
                      Score: {Math.round(factor.score)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectHealthPage;
