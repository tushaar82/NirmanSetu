import { useQuery } from "@tanstack/react-query";
import { projectHealthApi } from "@/api/projectHealth.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { HealthScoreLevel, TrendDirection } from "@/types/projectHealth";

interface ProjectHealthCardProps {
  className?: string;
}

const getScoreColor = (score: number, status: HealthScoreLevel) => {
  switch (status) {
    case "excellent":
      return "text-emerald-600";
    case "good":
      return "text-blue-600";
    case "fair":
      return "text-yellow-600";
    case "poor":
      return "text-orange-600";
    case "critical":
      return "text-red-600";
    default:
      return "text-slate-600";
  }
};

const getScoreBg = (status: HealthScoreLevel) => {
  switch (status) {
    case "excellent":
      return "bg-emerald-50 border-emerald-200";
    case "good":
      return "bg-blue-50 border-blue-200";
    case "fair":
      return "bg-yellow-50 border-yellow-200";
    case "poor":
      return "bg-orange-50 border-orange-200";
    case "critical":
      return "bg-red-50 border-red-200";
    default:
      return "bg-slate-50 border-slate-200";
  }
};

const getTrendIcon = (trend: TrendDirection) => {
  switch (trend) {
    case "improving":
      return <TrendingUp className="w-4 h-4 text-emerald-600" />;
    case "declining":
      return <TrendingDown className="w-4 h-4 text-red-600" />;
    case "stable":
      return <Minus className="w-4 h-4 text-slate-600" />;
  }
};

const getStatusIcon = (status: HealthScoreLevel) => {
  switch (status) {
    case "excellent":
    case "good":
      return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
    case "fair":
      return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    case "poor":
      return <AlertTriangle className="w-5 h-5 text-orange-600" />;
    case "critical":
      return <XCircle className="w-5 h-5 text-red-600" />;
  }
};

export function ProjectHealthCard({ className }: ProjectHealthCardProps) {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["health-summary"],
    queryFn: () => projectHealthApi.getHealthSummary(),
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Project Health Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-slate-200 rounded-lg" />
            <div className="grid grid-cols-3 gap-4">
              <div className="h-16 bg-slate-200 rounded" />
              <div className="h-16 bg-slate-200 rounded" />
              <div className="h-16 bg-slate-200 rounded" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!summary) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Project Health Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No health data available</p>
        </CardContent>
      </Card>
    );
  }

  const overallStatus =
    summary.averageScore >= 80
      ? "excellent"
      : summary.averageScore >= 70
      ? "good"
      : summary.averageScore >= 60
      ? "fair"
      : summary.averageScore >= 40
      ? "poor"
      : "critical";

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Project Health Overview
          {summary.scoreChange !== 0 && (
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                summary.scoreChange > 0
                  ? "text-emerald-600 bg-emerald-50"
                  : "text-red-600 bg-red-50"
              )}
            >
              {summary.scoreChange > 0 ? "+" : ""}
              {summary.scoreChange} this week
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Score */}
        <div
          className={cn(
            "flex items-center justify-between p-4 rounded-lg border",
            getScoreBg(overallStatus)
          )}
        >
          <div className="flex items-center gap-3">
            {getStatusIcon(overallStatus)}
            <div>
              <p className="text-sm text-muted-foreground">Overall Health Score</p>
              <p
                className={cn(
                  "text-3xl font-bold",
                  getScoreColor(summary.averageScore, overallStatus)
                )}
              >
                {Math.round(summary.averageScore)}
                <span className="text-base font-normal text-muted-foreground">
                  /100
                </span>
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              {summary.scoreChange > 0 && (
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              )}
              {summary.scoreChange < 0 && (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span
                className={cn(
                  "text-sm font-medium",
                  summary.scoreChange > 0
                    ? "text-emerald-600"
                    : summary.scoreChange < 0
                    ? "text-red-600"
                    : "text-slate-600"
                )}
              >
                {summary.scoreChange > 0 ? "+" : ""}
                {summary.scoreChange} from last week
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on {summary.totalProjects} active projects
            </p>
          </div>
        </div>

        {/* Project Status Breakdown */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-emerald-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {summary.healthyProjects}
            </p>
            <p className="text-xs text-emerald-700">Healthy</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {summary.atRiskProjects}
            </p>
            <p className="text-xs text-yellow-700">At Risk</p>
          </div>
          <div className="p-3 bg-red-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-red-600">
              {summary.criticalProjects}
            </p>
            <p className="text-xs text-red-700">Critical</p>
          </div>
        </div>

        {/* Alerts & Risks */}
        <div className="flex gap-2">
          {summary.openAlerts > 0 && (
            <Badge
              variant="outline"
              className="flex-1 justify-center py-1.5 bg-amber-50 text-amber-700 border-amber-200"
            >
              <AlertTriangle className="w-3 h-3 mr-1" />
              {summary.openAlerts} open alerts
            </Badge>
          )}
          {summary.activeRisks > 0 && (
            <Badge
              variant="outline"
              className="flex-1 justify-center py-1.5 bg-orange-50 text-orange-700 border-orange-200"
            >
              <AlertCircle className="w-3 h-3 mr-1" />
              {summary.activeRisks} active risks
            </Badge>
          )}
        </div>

        {/* Trends */}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground mb-2">30-Day Trends</p>
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs">
                {summary.trends.improving} improving
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-xs">{summary.trends.stable} stable</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs">
                {summary.trends.declining} declining
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
