import { AlertTriangle, ShieldAlert, FileWarning, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface RiskAlert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  description: string;
  module: "rera" | "labour" | "financial" | "safety" | "contractor";
  actionUrl?: string;
  actionLabel?: string;
}

interface RiskAlertBannerProps {
  alerts?: RiskAlert[];
  className?: string;
}

const defaultAlerts: RiskAlert[] = [
  {
    id: "1",
    type: "critical",
    title: "RERA QPR Filing Overdue",
    description: "Sunrise Residency QPR for Q4 2024 is 5 days overdue. Immediate action required to avoid penalties.",
    module: "rera",
    actionUrl: "/rera/projects/PRJ-002/qpr",
    actionLabel: "File Now",
  },
  {
    id: "2",
    type: "warning",
    title: "Escrow Balance Below 70%",
    description: "Riverview Heights escrow balance has dropped to 68%. Replenishment required within 7 days.",
    module: "financial",
    actionUrl: "/financial",
    actionLabel: "View Details",
  },
  {
    id: "3",
    type: "warning",
    title: "Contractor License Expiring",
    description: "ABC Constructions' labour license expires in 15 days. Renewal application pending.",
    module: "contractor",
    actionUrl: "/contractors",
    actionLabel: "Renew License",
  },
];

const alertConfig = {
  critical: {
    icon: ShieldAlert,
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    iconColor: "text-red-600",
    titleColor: "text-red-900",
    textColor: "text-red-700",
    buttonVariant: "destructive" as const,
  },
  warning: {
    icon: AlertTriangle,
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    iconColor: "text-amber-600",
    titleColor: "text-amber-900",
    textColor: "text-amber-700",
    buttonVariant: "outline" as const,
  },
  info: {
    icon: FileWarning,
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    iconColor: "text-blue-600",
    titleColor: "text-blue-900",
    textColor: "text-blue-700",
    buttonVariant: "outline" as const,
  },
};

export function RiskAlertBanner({
  alerts = defaultAlerts,
  className,
}: RiskAlertBannerProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  const handleDismiss = (id: string) => {
    setDismissedAlerts((prev) => new Set(prev).add(id));
  };

  const visibleAlerts = alerts.filter((alert) => !dismissedAlerts.has(alert.id));

  if (visibleAlerts.length === 0) {
    return null;
  }

  // Show the highest priority alert (critical first, then warning, then info)
  const priorityOrder = { critical: 0, warning: 1, info: 2 };
  const sortedAlerts = [...visibleAlerts].sort(
    (a, b) => priorityOrder[a.type] - priorityOrder[b.type]
  );
  const displayAlert = sortedAlerts[0];
  const config = alertConfig[displayAlert.type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        config.bgColor,
        config.borderColor,
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <Icon className={cn("h-5 w-5 mt-0.5", config.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className={cn("text-sm font-semibold", config.titleColor)}>
                {displayAlert.title}
              </h3>
              <p className={cn("text-sm mt-1", config.textColor)}>
                {displayAlert.description}
              </p>
              {displayAlert.actionUrl && (
                <Button
                  size="sm"
                  variant={config.buttonVariant}
                  className="mt-3 h-8 text-xs"
                  onClick={() => window.location.href = displayAlert.actionUrl!}
                >
                  {displayAlert.actionLabel || "Take Action"}
                </Button>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-6 w-6 flex-shrink-0 -mt-1 -mr-1",
                config.textColor,
                "hover:bg-black/5"
              )}
              onClick={() => handleDismiss(displayAlert.id)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Alert Counter */}
      {sortedAlerts.length > 1 && (
        <div className="mt-3 pt-3 border-t border-black/5">
          <p className={cn("text-xs", config.textColor)}>
            +{sortedAlerts.length - 1} more alert{sortedAlerts.length > 2 ? "s" : ""} requiring attention
          </p>
        </div>
      )}
    </div>
  );
}
