import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Building2,
  Users,
  Wallet,
  FileText,
  Shield,
  ClipboardCheck,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  HardHat,
  BarChart3,
  CalendarDays,
  CreditCard,
  CalendarClock,
  PieChart,
  HeartPulse,
  ScrollText,
  Construction,
  Calculator,
  Lock,
} from "lucide-react";

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
  children?: { path: string; label: string }[];
  roles?: string[];
}

interface SidebarProps {
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ 
  collapsed = false, 
  onCollapsedChange, 
  onNavigate,
  className 
}: SidebarProps) {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const userRole = user?.role || "viewer";
  const [expandedSections, setExpandedSections] = useState<string[]>(["labour", "rera", "safety", "clra", "bocw", "tax", "dpdp"]);

  const hasAccess = (roles?: string[]) => {
    if (!roles) return true;
    return roles.includes(userRole);
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (item: NavItem) => {
    if (isActive(item.path)) return true;
    if (item.children) {
      return item.children.some((child) => location.pathname === child.path);
    }
    return false;
  };

  const handleNavClick = () => {
    onNavigate?.();
  };

  const navItems: NavItem[] = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      path: "/projects",
      label: "Projects",
      icon: Building2,
      roles: ["super_admin", "company_admin"],
    },
    {
      path: "/labour",
      label: "Labour",
      icon: HardHat,
      roles: ["super_admin", "company_admin", "compliance_officer", "project_manager", "site_engineer"],
      children: [
        { path: "/labour/workers", label: "Workers" },
        { path: "/labour/attendance", label: "Attendance" },
        { path: "/labour/wages", label: "Wages" },
        { path: "/labour/compliance", label: "Compliance Dashboard" },
      ],
    },
    {
      path: "/financial",
      label: "Financial",
      icon: Wallet,
      roles: ["super_admin", "company_admin", "finance_manager"],
    },
    {
      path: "/rera",
      label: "RERA",
      icon: FileText,
      children: [
        { path: "/rera/projects", label: "Project List" },
        { path: "/rera/qpr", label: "QPR Filing" },
      ],
    },
    {
      path: "/safety",
      label: "Safety",
      icon: Shield,
      children: [
        { path: "/safety/dashboard", label: "Dashboard" },
        { path: "/safety/incidents", label: "Incidents" },
      ],
    },
    {
      path: "/clra",
      label: "CLRA",
      icon: ScrollText,
      roles: ["super_admin", "company_admin", "compliance_officer", "project_manager"],
      children: [
        { path: "/clra/forms", label: "Statutory Forms" },
        { path: "/clra/muster-roll", label: "Muster Roll" },
        { path: "/clra/wages-register", label: "Wages Register" },
        { path: "/clra/licenses", label: "Contractor Licenses" },
      ],
    },
    {
      path: "/bocw",
      label: "BOCW",
      icon: Construction,
      roles: ["super_admin", "company_admin", "compliance_officer", "project_manager"],
      children: [
        { path: "/bocw/cess", label: "Cess Calculator" },
        { path: "/bocw/enrollment", label: "Worker Enrollment" },
        { path: "/bocw/certificates", label: "90-Day Certificates" },
        { path: "/bocw/welfare", label: "Welfare Benefits" },
      ],
    },
    {
      path: "/tax",
      label: "Tax Exposure",
      icon: Calculator,
      roles: ["super_admin", "company_admin", "finance_manager"],
      children: [
        { path: "/tax/dashboard", label: "Dashboard" },
        { path: "/tax/gst", label: "GST Returns" },
        { path: "/tax/tds", label: "TDS Compliance" },
        { path: "/tax/rcm", label: "RCM Tracker" },
      ],
    },
    {
      path: "/dpdp",
      label: "DPDP",
      icon: Lock,
      roles: ["super_admin", "company_admin", "compliance_officer"],
      children: [
        { path: "/dpdp/consent", label: "Consent Management" },
        { path: "/dpdp/aadhaar", label: "Aadhaar Masking" },
        { path: "/dpdp/breach", label: "Breach Reports" },
        { path: "/dpdp/sdf", label: "SDF Compliance" },
      ],
    },
    { 
      path: "/compliance", 
      label: "Compliance", 
      icon: CalendarClock,
      roles: ["super_admin", "company_admin", "compliance_officer", "finance_manager", "project_manager"],
    },
    { path: "/contractors", label: "Contractors", icon: Users },
    { 
      path: "/dpr", 
      label: "Daily Reports", 
      icon: CalendarDays,
      roles: ["super_admin", "company_admin", "project_manager", "site_engineer"],
    },
    { 
      path: "/payments", 
      label: "Payments", 
      icon: CreditCard,
      roles: ["super_admin", "company_admin", "finance_manager", "project_manager"],
    },
    { 
      path: "/cost-control", 
      label: "Cost Control", 
      icon: PieChart,
      roles: ["super_admin", "company_admin", "finance_manager", "project_manager"],
    },
    { 
      path: "/health", 
      label: "Project Health", 
      icon: HeartPulse,
      roles: ["super_admin", "company_admin", "project_manager", "compliance_officer"],
    },
    { path: "/documents", label: "Documents", icon: FileText },
    { path: "/reports", label: "Reports", icon: BarChart3 },
    { path: "/audit", label: "Audit", icon: ClipboardCheck },
  ];

  const bottomNavItems: NavItem[] = [
    { path: "/settings", label: "Settings", icon: Settings },
    { path: "/help", label: "Help & Support", icon: HelpCircle },
  ];

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Logo Section */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-semibold text-slate-900">NirmanSetu</span>
          </div>
        )}
        {collapsed && (
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center mx-auto">
            <Building2 className="h-5 w-5 text-white" />
          </div>
        )}
        
        {/* Collapse Toggle - Desktop only */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onCollapsedChange?.(!collapsed)}
          className={cn(
            "h-7 w-7 text-slate-400 hover:text-slate-600 hover:bg-slate-100 hidden lg:flex",
            collapsed && "hidden"
          )}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        
        {/* Expand Toggle - Desktop only */}
        {collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange?.(false)}
            className="h-7 w-7 text-slate-400 hover:text-slate-600 hover:bg-slate-100 absolute -right-3 bg-white border border-slate-200 rounded-full hidden lg:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.filter(item => hasAccess(item.roles)).map((item) => (
          <div key={item.path}>
            {item.children && !collapsed ? (
              <div>
                <button
                  onClick={() => toggleSection(item.path.slice(1))}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    isParentActive(item)
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </div>
                  {expandedSections.includes(item.path.slice(1)) ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {expandedSections.includes(item.path.slice(1)) && (
                  <div className="mt-1 ml-6 pl-3 border-l border-slate-200 space-y-1">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center px-3 py-2 text-sm rounded-lg transition-colors",
                            isActive
                              ? "bg-blue-50 text-blue-700 font-medium"
                              : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          )
                        }
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                to={item.path}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    collapsed && "justify-center"
                  )
                }
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            )}
          </div>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-slate-200 py-3 px-3 space-y-1">
        {bottomNavItems.filter(item => hasAccess(item.roles)).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={handleNavClick}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                collapsed && "justify-center"
              )
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
