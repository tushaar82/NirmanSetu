import { Building2, Users, Wallet, Shield, HardHat, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplianceCard {
  title: string;
  score: number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  trend?: { value: number; isPositive: boolean };
}

interface ComplianceSummaryCardsProps {
  stats?: {
    reraComplianceScore: number;
    labourComplianceScore: number;
    financialComplianceScore: number;
    ehsSafetyScore: number;
    contractorComplianceRate: number;
    overallHealthScore: number;
  };
}

export function ComplianceSummaryCards({ stats }: ComplianceSummaryCardsProps) {
  // Default/demo values
  const defaultStats = {
    reraComplianceScore: 92,
    labourComplianceScore: 88,
    financialComplianceScore: 95,
    ehsSafetyScore: 85,
    contractorComplianceRate: 90,
    overallHealthScore: 90,
  };

  const data = stats || defaultStats;

  const cards: ComplianceCard[] = [
    {
      title: "RERA Compliance",
      score: data.reraComplianceScore,
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      trend: { value: 2.5, isPositive: true },
    },
    {
      title: "Labour Compliance",
      score: data.labourComplianceScore,
      icon: Users,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      trend: { value: 1.2, isPositive: true },
    },
    {
      title: "Financial Compliance",
      score: data.financialComplianceScore,
      icon: Wallet,
      color: "text-violet-600",
      bgColor: "bg-violet-50",
      trend: { value: 0.8, isPositive: true },
    },
    {
      title: "EHS Safety Score",
      score: data.ehsSafetyScore,
      icon: Shield,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      trend: { value: 1.5, isPositive: false },
    },
    {
      title: "Contractor Health",
      score: data.contractorComplianceRate,
      icon: HardHat,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      trend: { value: 3.0, isPositive: true },
    },
    {
      title: "Overall Health",
      score: data.overallHealthScore,
      icon: TrendingUp,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      trend: { value: 4.2, isPositive: true },
    },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600";
    if (score >= 70) return "text-amber-600";
    return "text-red-600";
  };

  const getProgressColor = (score: number) => {
    if (score >= 90) return "bg-emerald-500";
    if (score >= 70) return "bg-amber-500";
    return "bg-red-500";
  };

  const getStatusLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    return "Needs Attention";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={cn(
            "group p-5 rounded-xl",
            "bg-white border border-slate-200",
            "transition-all duration-200",
            "hover:border-slate-300 hover:shadow-sm"
          )}
        >
          <div className="flex items-start justify-between">
            {/* Icon and Title */}
            <div className="flex items-center gap-3">
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", card.bgColor)}>
                <card.icon className={cn("h-5 w-5", card.color)} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-900">{card.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{getStatusLabel(card.score)}</p>
              </div>
            </div>

            {/* Score */}
            <div className="text-right">
              <div className="flex items-baseline gap-1">
                <span className={cn("text-2xl font-semibold", getScoreColor(card.score))}>
                  {card.score}
                </span>
                <span className="text-sm text-slate-400">%</span>
              </div>
              {card.trend && (
                <div
                  className={cn(
                    "flex items-center justify-end gap-1 mt-1 text-xs",
                    card.trend.isPositive ? "text-emerald-600" : "text-red-600"
                  )}
                >
                  <span>{card.trend.isPositive ? "↑" : "↓"}</span>
                  <span>{Math.abs(card.trend.value)}%</span>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-500", getProgressColor(card.score))}
                style={{ width: `${card.score}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
