import { Calendar, Clock, FileText, CreditCard, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface UpcomingDeadline {
  id: string;
  title: string;
  projectName: string;
  dueDate: string;
  type: "rera_filing" | "license_renewal" | "payment" | "audit" | "other";
  daysRemaining: number;
}

interface ComplianceCalendarProps {
  deadlines?: UpcomingDeadline[];
}

export function ComplianceCalendar({ deadlines }: ComplianceCalendarProps) {
  const defaultDeadlines: UpcomingDeadline[] = [
    {
      id: "1",
      title: "QPR Filing - Q1 2025",
      projectName: "Sunrise Apartments",
      dueDate: "2025-04-20",
      type: "rera_filing",
      daysRemaining: 5,
    },
    {
      id: "2",
      title: "Contractor License Renewal",
      projectName: "ABC Constructions",
      dueDate: "2025-03-25",
      type: "license_renewal",
      daysRemaining: 3,
    },
    {
      id: "3",
      title: "GST Payment",
      projectName: "All Projects",
      dueDate: "2025-03-20",
      type: "payment",
      daysRemaining: 1,
    },
    {
      id: "4",
      title: "Safety Audit",
      projectName: "Green Valley Residency",
      dueDate: "2025-04-05",
      type: "audit",
      daysRemaining: 12,
    },
    {
      id: "5",
      title: "Form XVI Submission",
      projectName: "Sunrise Apartments",
      dueDate: "2025-04-10",
      type: "other",
      daysRemaining: 18,
    },
  ];

  const data = deadlines || defaultDeadlines;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "rera_filing":
        return FileText;
      case "license_renewal":
        return Clock;
      case "payment":
        return CreditCard;
      case "audit":
        return Shield;
      default:
        return Calendar;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "rera_filing":
        return "bg-blue-50 text-blue-600";
      case "license_renewal":
        return "bg-violet-50 text-violet-600";
      case "payment":
        return "bg-red-50 text-red-600";
      case "audit":
        return "bg-amber-50 text-amber-600";
      default:
        return "bg-slate-50 text-slate-600";
    }
  };

  const getUrgencyColor = (days: number) => {
    if (days <= 3) return "bg-red-500";
    if (days <= 7) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-1">
      {data.map((deadline, index) => {
        const Icon = getTypeIcon(deadline.type);
        const isLast = index === data.length - 1;

        return (
          <div
            key={deadline.id}
            className={cn(
              "group flex items-start gap-3 p-3 rounded-lg transition-colors",
              "hover:bg-slate-50",
              !isLast && "border-b border-slate-100"
            )}
          >
            {/* Icon */}
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg shrink-0",
                getTypeColor(deadline.type)
              )}
            >
              <Icon className="h-4 w-4" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 group-hover:text-slate-800">
                {deadline.title}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{deadline.projectName}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-xs text-slate-400">{formatDate(deadline.dueDate)}</span>
                <span className="text-slate-300">•</span>
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-0.5 rounded-full",
                    deadline.daysRemaining <= 3
                      ? "bg-red-50 text-red-600"
                      : deadline.daysRemaining <= 7
                      ? "bg-amber-50 text-amber-600"
                      : "bg-emerald-50 text-emerald-600"
                  )}
                >
                  {deadline.daysRemaining} days
                </span>
              </div>
            </div>

            {/* Urgency Indicator */}
            <div className="flex flex-col items-end gap-1">
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  getUrgencyColor(deadline.daysRemaining)
                )}
              />
            </div>
          </div>
        );
      })}

      <Button
        variant="ghost"
        size="sm"
        className="w-full mt-2 text-slate-500 hover:text-slate-700 gap-1"
      >
        View all deadlines
        <Calendar className="h-4 w-4" />
      </Button>
    </div>
  );
}
