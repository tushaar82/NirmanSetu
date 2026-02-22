import { useEffect, useState } from "react";
import {
  FileText,
  Users,
  Wallet,
  Shield,
  CheckCircle,
  AlertCircle,
  Upload,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Activity {
  id: string;
  type: "document" | "payment" | "compliance" | "user" | "safety" | "upload";
  title: string;
  description: string;
  timestamp: string;
  user: string;
}

interface ActivityFeedProps {
  className?: string;
}

export function ActivityFeed({ className }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setActivities(sampleActivities);
      setLoading(false);
    }, 500);
  }, []);

  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "document":
        return FileText;
      case "payment":
        return Wallet;
      case "compliance":
        return CheckCircle;
      case "user":
        return Users;
      case "safety":
        return Shield;
      case "upload":
        return Upload;
      default:
        return AlertCircle;
    }
  };

  const getActivityColor = (type: Activity["type"]) => {
    switch (type) {
      case "document":
        return "bg-blue-50 text-blue-600";
      case "payment":
        return "bg-emerald-50 text-emerald-600";
      case "compliance":
        return "bg-violet-50 text-violet-600";
      case "user":
        return "bg-amber-50 text-amber-600";
      case "safety":
        return "bg-red-50 text-red-600";
      case "upload":
        return "bg-cyan-50 text-cyan-600";
      default:
        return "bg-slate-50 text-slate-600";
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const sampleActivities: Activity[] = [
    {
      id: "1",
      type: "document",
      title: "Document Uploaded",
      description: "Building permit for Riverview Heights",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      user: "John Smith",
    },
    {
      id: "2",
      type: "payment",
      title: "Payment Processed",
      description: "₹2,50,000 paid to ABC Contractors",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      user: "Finance Team",
    },
    {
      id: "3",
      type: "compliance",
      title: "QPR Filed",
      description: "Quarterly progress report submitted for Sunrise Residency",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      user: "RERA Manager",
    },
    {
      id: "4",
      type: "safety",
      title: "Safety Audit",
      description: "Monthly safety inspection completed - No issues found",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      user: "Safety Officer",
    },
    {
      id: "5",
      type: "user",
      title: "Worker Added",
      description: "15 new workers registered for Project B",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      user: "HR Manager",
    },
  ];

  const displayActivities = activities.length > 0 ? activities : sampleActivities;

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-100 animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
              <div className="h-3 w-1/2 bg-slate-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("space-y-1", className)}>
      {displayActivities.map((activity, index) => {
        const Icon = getActivityIcon(activity.type);
        const isLast = index === displayActivities.length - 1;

        return (
          <div
            key={activity.id}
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
                getActivityColor(activity.type)
              )}
            >
              <Icon className="h-4 w-4" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 group-hover:text-slate-800">
                {activity.title}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                {activity.description}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-xs text-slate-400">{formatTime(activity.timestamp)}</span>
                <span className="text-slate-300">•</span>
                <span className="text-xs text-slate-500 truncate">{activity.user}</span>
              </div>
            </div>
          </div>
        );
      })}

      <Button
        variant="ghost"
        size="sm"
        className="w-full mt-2 text-slate-500 hover:text-slate-700 gap-1"
      >
        View all activity
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
