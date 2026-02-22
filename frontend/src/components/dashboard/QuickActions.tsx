import {
  Plus,
  FileText,
  Users,
  Upload,
  Building2,
  Clock,
  TrendingUp,
  Shield,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  route?: string;
  color: string;
  bgColor: string;
  onClick?: () => void;
}

export function QuickActions() {
  const navigate = useNavigate();

  const actions: QuickAction[] = [
    {
      id: "view_contractors",
      label: "Contractors",
      description: "Manage contractors",
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      route: "/contractors",
    },
    {
      id: "view_workers",
      label: "Workers",
      description: "View workforce",
      icon: Users,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      route: "/labour/workers",
    },
    {
      id: "upload_doc",
      label: "Documents",
      description: "Upload files",
      icon: Upload,
      color: "text-violet-600",
      bgColor: "bg-violet-50",
      route: "/documents",
    },
    {
      id: "qpr_filing",
      label: "QPR Filing",
      description: "File reports",
      icon: FileText,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      route: "/rera/projects",
    },
    {
      id: "mark_attendance",
      label: "Attendance",
      description: "Track hours",
      icon: Clock,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      route: "/labour/attendance",
    },
    {
      id: "create_invoice",
      label: "Financial",
      description: "View invoices",
      icon: Plus,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      route: "/financial",
    },
    {
      id: "view_wages",
      label: "Wages",
      description: "Calculate pay",
      icon: TrendingUp,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      route: "/labour/wages",
    },
    {
      id: "safety_check",
      label: "Safety",
      description: "Check compliance",
      icon: Shield,
      color: "text-red-600",
      bgColor: "bg-red-50",
      route: "/safety",
    },
  ];

  const handleAction = (action: QuickAction) => {
    if (action.onClick) {
      action.onClick();
    } else if (action.route) {
      navigate(action.route);
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={() => handleAction(action)}
          className={cn(
            "group flex items-center gap-3 p-4 rounded-xl",
            "bg-white border border-slate-200",
            "transition-all duration-200",
            "hover:border-slate-300 hover:shadow-sm hover:-translate-y-0.5",
            "focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          )}
        >
          {/* Icon */}
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg shrink-0",
              "transition-colors duration-200",
              action.bgColor,
              action.color
            )}
          >
            <action.icon className="h-5 w-5" />
          </div>
          
          {/* Text */}
          <div className="text-left min-w-0">
            <span className="block text-sm font-medium text-slate-900 group-hover:text-slate-800">
              {action.label}
            </span>
            <span className="block text-xs text-slate-500 group-hover:text-slate-600">
              {action.description}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
