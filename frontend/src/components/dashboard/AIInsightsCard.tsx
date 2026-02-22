import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sparkles,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AIInsight {
  id: string;
  type: "improvement" | "warning" | "opportunity" | "action";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  actionLabel?: string;
  actionUrl?: string;
}

interface AIInsightsCardProps {
  insights?: AIInsight[];
  className?: string;
}

const defaultInsights: AIInsight[] = [
  {
    id: "1",
    type: "improvement",
    title: "Optimize QPR Filing Schedule",
    description: "Based on historical data, filing QPRs in the first week of the month reduces errors by 40%. Consider adjusting your workflow.",
    impact: "high",
    actionLabel: "View Schedule",
    actionUrl: "/rera",
  },
  {
    id: "2",
    type: "opportunity",
    title: "Vendor Consolidation Opportunity",
    description: "You have 5 contractors with overlapping specializations. Consolidating could reduce compliance overhead by 15%.",
    impact: "medium",
    actionLabel: "Review Vendors",
    actionUrl: "/contractors",
  },
  {
    id: "3",
    type: "warning",
    title: "Attendance Pattern Anomaly",
    description: "Site B shows 23% higher absenteeism on Mondays. Consider implementing weekend shift incentives.",
    impact: "medium",
    actionLabel: "Investigate",
    actionUrl: "/labour/attendance",
  },
  {
    id: "4",
    type: "action",
    title: "GST Input Credit Opportunity",
    description: "₹2.3L of unclaimed ITC identified from last quarter's invoices. File before month-end to claim.",
    impact: "high",
    actionLabel: "Claim Now",
    actionUrl: "/financial",
  },
];

const insightConfig = {
  improvement: {
    icon: TrendingUp,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    borderColor: "border-emerald-200",
    bgColor: "bg-emerald-50/50",
  },
  warning: {
    icon: AlertCircle,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    borderColor: "border-amber-200",
    bgColor: "bg-amber-50/50",
  },
  opportunity: {
    icon: Lightbulb,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    borderColor: "border-blue-200",
    bgColor: "bg-blue-50/50",
  },
  action: {
    icon: CheckCircle,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    borderColor: "border-violet-200",
    bgColor: "bg-violet-50/50",
  },
};

const impactConfig = {
  high: "text-red-600 bg-red-50",
  medium: "text-amber-600 bg-amber-50",
  low: "text-blue-600 bg-blue-50",
};

export function AIInsightsCard({
  insights = defaultInsights,
  className,
}: AIInsightsCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-violet-500" />
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            AI-Powered Insights
          </CardTitle>
          <span className="text-xs text-slate-400">Updated 2 hours ago</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {insights.map((insight) => {
            const config = insightConfig[insight.type];
            const Icon = config.icon;

            return (
              <div
                key={insight.id}
                className={cn(
                  "p-3 rounded-lg border transition-all hover:shadow-sm",
                  config.bgColor,
                  config.borderColor
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0",
                      config.iconBg
                    )}
                  >
                    <Icon className={cn("h-4 w-4", config.iconColor)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-medium text-slate-900">
                          {insight.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {insight.description}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 capitalize",
                          impactConfig[insight.impact]
                        )}
                      >
                        {insight.impact}
                      </span>
                    </div>
                    {insight.actionLabel && insight.actionUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "mt-2 h-7 text-xs gap-1 -ml-2 hover:bg-white/50",
                          config.iconColor
                        )}
                        onClick={() => window.location.href = insight.actionUrl!}
                      >
                        {insight.actionLabel}
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center">
            Insights are generated based on your project data and compliance patterns
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
