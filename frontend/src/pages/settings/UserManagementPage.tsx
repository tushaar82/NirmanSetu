import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Edit2,
  RefreshCw,
  Building,
  MapPin,
  Briefcase,
  AlertCircle,
  UserCog,
  ChevronDown,
  ChevronRight,
  FolderKanban,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// Enhanced User Role Types with granular permissions
type Permission = 
  | "projects.view" | "projects.create" | "projects.edit" | "projects.delete"
  | "workers.view" | "workers.create" | "workers.edit" | "workers.delete"
  | "contractors.view" | "contractors.create" | "contractors.edit" | "contractors.verify"
  | "finance.view" | "finance.create" | "finance.approve" | "finance.reports"
  | "reports.view" | "reports.create" | "reports.export"
  | "settings.view" | "settings.users" | "settings.company"
  | "rera.view" | "rera.file"
  | "safety.view" | "safety.manage"
  | "documents.view" | "documents.upload" | "documents.approve";

type UserRole = 
  | "super_admin"      // Full access - Company Owner/Director
  | "admin"            // Admin access - Operations Head
  | "project_manager"  // Project access - Project Head
  | "site_engineer"    // Site access - Site Engineer/Supervisor
  | "finance_manager"  // Finance access - Accounts Head
  | "accounts_exec"    // Limited finance - Junior Accountant
  | "compliance_officer" // Compliance access - Legal/Compliance
  | "hr_manager"       // HR access - HR Head
  | "viewer";          // Read-only - Auditor/Consultant

interface Project {
  id: string;
  name: string;
  location: string;
  status: "active" | "completed" | "on_hold";
}

interface UserPermissions {
  role: UserRole;
  projects: string[]; // "all" or specific project IDs
  permissions: Permission[];
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  designation: string;
  permissions: UserPermissions;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  reportingTo?: string;
}

// Indian Real Estate Company Departments
const DEPARTMENTS = [
  { value: "operations", label: "Operations" },
  { value: "projects", label: "Project Management" },
  { value: "finance", label: "Finance & Accounts" },
  { value: "legal", label: "Legal & Compliance" },
  { value: "hr", label: "Human Resources" },
  { value: "sales", label: "Sales & Marketing" },
  { value: "procurement", label: "Procurement" },
  { value: "safety", label: "Safety & Quality" },
];

// Role Definitions with Default Permissions
const ROLE_DEFINITIONS: Record<UserRole, { 
  label: string; 
  description: string;
  defaultPermissions: Permission[];
  canAccessAllProjects: boolean;
}> = {
  super_admin: {
    label: "Super Admin",
    description: "Full system access - Company Owner/Director",
    defaultPermissions: ["projects.view", "projects.create", "projects.edit", "projects.delete", "workers.view", "workers.create", "workers.edit", "workers.delete", "contractors.view", "contractors.create", "contractors.edit", "contractors.verify", "finance.view", "finance.create", "finance.approve", "finance.reports", "reports.view", "reports.create", "reports.export", "settings.view", "settings.users", "settings.company", "rera.view", "rera.file", "safety.view", "safety.manage", "documents.view", "documents.upload", "documents.approve"],
    canAccessAllProjects: true,
  },
  admin: {
    label: "Administrator",
    description: "Operations management - Operations Head",
    defaultPermissions: ["projects.view", "projects.create", "projects.edit", "workers.view", "workers.create", "workers.edit", "contractors.view", "contractors.create", "contractors.edit", "finance.view", "finance.create", "reports.view", "reports.create", "settings.view", "settings.users", "rera.view", "rera.file", "safety.view", "safety.manage", "documents.view", "documents.upload"],
    canAccessAllProjects: true,
  },
  project_manager: {
    label: "Project Manager",
    description: "Project oversight - Project Head",
    defaultPermissions: ["projects.view", "projects.edit", "workers.view", "workers.create", "workers.edit", "contractors.view", "contractors.create", "finance.view", "reports.view", "reports.create", "rera.view", "safety.view", "safety.manage", "documents.view", "documents.upload"],
    canAccessAllProjects: false,
  },
  site_engineer: {
    label: "Site Engineer",
    description: "Site operations - Site Engineer/Supervisor",
    defaultPermissions: ["projects.view", "workers.view", "workers.create", "workers.edit", "contractors.view", "reports.view", "reports.create", "safety.view", "safety.manage", "documents.view", "documents.upload"],
    canAccessAllProjects: false,
  },
  finance_manager: {
    label: "Finance Manager",
    description: "Financial control - Accounts Head",
    defaultPermissions: ["projects.view", "contractors.view", "finance.view", "finance.create", "finance.approve", "finance.reports", "reports.view", "reports.export", "rera.view", "documents.view", "documents.approve"],
    canAccessAllProjects: true,
  },
  accounts_exec: {
    label: "Accounts Executive",
    description: "Accounting operations - Junior Accountant",
    defaultPermissions: ["projects.view", "contractors.view", "finance.view", "finance.create", "reports.view", "documents.view"],
    canAccessAllProjects: false,
  },
  compliance_officer: {
    label: "Compliance Officer",
    description: "Legal compliance - Legal/Compliance Head",
    defaultPermissions: ["projects.view", "contractors.view", "contractors.verify", "finance.view", "reports.view", "rera.view", "rera.file", "safety.view", "documents.view", "documents.approve"],
    canAccessAllProjects: true,
  },
  hr_manager: {
    label: "HR Manager",
    description: "Workforce management - HR Head",
    defaultPermissions: ["projects.view", "workers.view", "workers.create", "workers.edit", "workers.delete", "reports.view", "settings.view", "settings.users"],
    canAccessAllProjects: false,
  },
  viewer: {
    label: "Viewer",
    description: "Read-only access - Auditor/Consultant",
    defaultPermissions: ["projects.view", "workers.view", "contractors.view", "finance.view", "reports.view", "rera.view", "safety.view", "documents.view"],
    canAccessAllProjects: false,
  },
};

// Mock Projects Data
const MOCK_PROJECTS: Project[] = [
  { id: "P001", name: "Sunshine Residency Phase 1", location: "Mumbai, Maharashtra", status: "active" },
  { id: "P002", name: "Green Valley Commercial", location: "Pune, Maharashtra", status: "active" },
  { id: "P003", name: "Ocean View Apartments", location: "Goa", status: "on_hold" },
  { id: "P004", name: "Metro Heights", location: "Bangalore, Karnataka", status: "completed" },
  { id: "P005", name: "Sunshine Residency Phase 2", location: "Mumbai, Maharashtra", status: "active" },
];

// Enhanced Mock Users with Project-Level Access
const MOCK_USERS: User[] = [
  {
    id: "U001",
    name: "Rajesh Sharma",
    email: "rajesh.sharma@nirman.com",
    phone: "+91 98765 43210",
    employeeId: "EMP001",
    department: "operations",
    designation: "Managing Director",
    permissions: {
      role: "super_admin",
      projects: ["all"],
      permissions: ROLE_DEFINITIONS.super_admin.defaultPermissions,
    },
    isActive: true,
    lastLoginAt: "2026-02-21T10:30:00Z",
    createdAt: "2025-01-15T00:00:00Z",
  },
  {
    id: "U002",
    name: "Priya Patel",
    email: "priya.patel@nirman.com",
    phone: "+91 98765 43211",
    employeeId: "EMP002",
    department: "operations",
    designation: "Head of Operations",
    permissions: {
      role: "admin",
      projects: ["all"],
      permissions: ROLE_DEFINITIONS.admin.defaultPermissions,
    },
    isActive: true,
    lastLoginAt: "2026-02-21T09:15:00Z",
    createdAt: "2025-01-20T00:00:00Z",
    reportingTo: "U001",
  },
  {
    id: "U003",
    name: "Amit Kumar",
    email: "amit.kumar@nirman.com",
    phone: "+91 98765 43212",
    employeeId: "EMP003",
    department: "projects",
    designation: "Senior Project Manager",
    permissions: {
      role: "project_manager",
      projects: ["P001", "P005"],
      permissions: ROLE_DEFINITIONS.project_manager.defaultPermissions,
    },
    isActive: true,
    lastLoginAt: "2026-02-20T18:45:00Z",
    createdAt: "2025-02-01T00:00:00Z",
    reportingTo: "U002",
  },
  {
    id: "U004",
    name: "Neha Gupta",
    email: "neha.gupta@nirman.com",
    phone: "+91 98765 43213",
    employeeId: "EMP004",
    department: "finance",
    designation: "Finance Manager",
    permissions: {
      role: "finance_manager",
      projects: ["all"],
      permissions: ROLE_DEFINITIONS.finance_manager.defaultPermissions,
    },
    isActive: true,
    lastLoginAt: "2026-02-21T08:00:00Z",
    createdAt: "2025-02-10T00:00:00Z",
    reportingTo: "U001",
  },
  {
    id: "U005",
    name: "Rahul Verma",
    email: "rahul.verma@nirman.com",
    phone: "+91 98765 43214",
    employeeId: "EMP005",
    department: "projects",
    designation: "Site Engineer",
    permissions: {
      role: "site_engineer",
      projects: ["P001"],
      permissions: ROLE_DEFINITIONS.site_engineer.defaultPermissions,
    },
    isActive: true,
    lastLoginAt: "2026-02-19T16:30:00Z",
    createdAt: "2025-03-01T00:00:00Z",
    reportingTo: "U003",
  },
  {
    id: "U006",
    name: "Suresh Iyer",
    email: "suresh.iyer@nirman.com",
    phone: "+91 98765 43215",
    employeeId: "EMP006",
    department: "legal",
    designation: "Compliance Officer",
    permissions: {
      role: "compliance_officer",
      projects: ["all"],
      permissions: ROLE_DEFINITIONS.compliance_officer.defaultPermissions,
    },
    isActive: false,
    createdAt: "2025-03-15T00:00:00Z",
    reportingTo: "U002",
  },
];

// Validation Schema for User Invitation
const inviteUserSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^[0-9]{10}$/, "Phone must be 10 digits"),
  employeeId: z.string().min(3, "Employee ID is required"),
  department: z.string().min(1, "Department is required"),
  designation: z.string().min(2, "Designation is required"),
  role: z.enum(["super_admin", "admin", "project_manager", "site_engineer", "finance_manager", "accounts_exec", "compliance_officer", "hr_manager", "viewer"]),
  projectAccess: z.enum(["all", "specific"]),
  selectedProjects: z.array(z.string()).optional(),
  reportingTo: z.string().optional(),
});

type InviteUserFormData = z.infer<typeof inviteUserSchema>;

export function UserManagementPage() {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [statusFilter] = useState<string>("all");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InviteUserFormData>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      role: "viewer",
      projectAccess: "specific",
      selectedProjects: [],
    },
  });

  const selectedRole = watch("role");
  const projectAccess = watch("projectAccess");
  const selectedProjects = watch("selectedProjects") || [];

  // Get role definition
  const roleDef = ROLE_DEFINITIONS[selectedRole];

  const inviteUserMutation = useMutation({
    mutationFn: async (_data: InviteUserFormData) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast.success("User invited successfully! Invitation email sent.");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      reset();
      setIsInviteModalOpen(false);
    },
    onError: () => {
      toast.error("Failed to send invitation");
    },
  });

  const toggleUserStatusMutation = useMutation({
    mutationFn: async ({ isActive }: { userId: string; isActive: boolean }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true, isActive };
    },
    onSuccess: (_data, variables) => {
      toast.success(`User ${variables.isActive ? "activated" : "deactivated"} successfully`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const onSubmit = (data: InviteUserFormData) => {
    inviteUserMutation.mutate(data);
  };

  const filteredUsers = useMemo(() => {
    return MOCK_USERS.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === "all" || user.permissions.role === roleFilter;
      const matchesDept = departmentFilter === "all" || user.department === departmentFilter;
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
          ? user.isActive
          : !user.isActive;
      const matchesTab =
        activeTab === "all"
          ? true
          : activeTab === "active"
          ? user.isActive
          : !user.isActive;
      return matchesSearch && matchesRole && matchesDept && matchesStatus && matchesTab;
    });
  }, [searchTerm, roleFilter, departmentFilter, statusFilter, activeTab]);

  const toggleProjectSelection = (projectId: string) => {
    const current = selectedProjects || [];
    if (current.includes(projectId)) {
      setValue("selectedProjects", current.filter((id) => id !== projectId));
    } else {
      setValue("selectedProjects", [...current, projectId]);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRoleBadgeColor = (role: UserRole) => {
    const colors: Record<UserRole, string> = {
      super_admin: "bg-red-100 text-red-700 border-red-200",
      admin: "bg-orange-100 text-orange-700 border-orange-200",
      project_manager: "bg-blue-100 text-blue-700 border-blue-200",
      site_engineer: "bg-green-100 text-green-700 border-green-200",
      finance_manager: "bg-purple-100 text-purple-700 border-purple-200",
      accounts_exec: "bg-pink-100 text-pink-700 border-pink-200",
      compliance_officer: "bg-amber-100 text-amber-700 border-amber-200",
      hr_manager: "bg-teal-100 text-teal-700 border-teal-200",
      viewer: "bg-gray-100 text-gray-700 border-gray-200",
    };
    return colors[role] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">
            Manage team access with project-level RBAC permissions
          </p>
        </div>
        <Button
          onClick={() => setIsInviteModalOpen(true)}
          className="bg-amber-600 hover:bg-amber-700"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Invite User
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-2xl font-bold">{MOCK_USERS.length}</p>
              </div>
              <Users className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Users</p>
                <p className="text-2xl font-bold text-green-600">
                  {MOCK_USERS.filter((u) => u.isActive).length}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Inactive</p>
                <p className="text-2xl font-bold text-gray-600">
                  {MOCK_USERS.filter((u) => !u.isActive).length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Admins</p>
                <p className="text-2xl font-bold text-amber-600">
                  {MOCK_USERS.filter((u) => 
                    ["super_admin", "admin"].includes(u.permissions.role)
                  ).length}
                </p>
              </div>
              <Shield className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Filters */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all">All Users</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="inactive">Inactive</TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-full sm:w-64"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {Object.entries(ROLE_DEFINITIONS).map(([key, def]) => (
                  <SelectItem key={key} value={key}>
                    {def.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-40">
                <Building className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Depts</SelectItem>
                {DEPARTMENTS.map((dept) => (
                  <SelectItem key={dept.value} value={dept.value}>
                    {dept.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-4">
          {/* Users Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">User</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Role</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Department</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Projects</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Last Login</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredUsers.map((user) => (
                      <>
                        <tr
                          key={user.id}
                          className={cn(
                            "hover:bg-gray-50 transition-colors",
                            !user.isActive && "bg-gray-50/50"
                          )}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-medium">
                                {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <p className="text-xs text-gray-400">{user.employeeId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className={cn("text-xs", getRoleBadgeColor(user.permissions.role))}
                            >
                              {ROLE_DEFINITIONS[user.permissions.role].label}
                            </Badge>
                            <p className="text-xs text-gray-500 mt-1">
                              {user.designation}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-700">
                              {DEPARTMENTS.find((d) => d.value === user.department)?.label || user.department}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {user.permissions.projects.includes("all") ? (
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                                All Projects
                              </Badge>
                            ) : (
                              <div className="space-y-1">
                                <Badge variant="outline" className="text-xs">
                                  {user.permissions.projects.length} Projects
                                </Badge>
                                <button
                                  onClick={() =>
                                    setExpandedUser(expandedUser === user.id ? null : user.id)
                                  }
                                  className="flex items-center text-xs text-blue-600 hover:underline ml-1"
                                >
                                  {expandedUser === user.id ? (
                                    <>
                                      <ChevronDown className="h-3 w-3 mr-1" />
                                      Hide
                                    </>
                                  ) : (
                                    <>
                                      <ChevronRight className="h-3 w-3 mr-1" />
                                      View
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {formatDate(user.lastLoginAt)}
                          </td>
                          <td className="px-4 py-3">
                            {user.isActive ? (
                              <Badge className="bg-green-100 text-green-700">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-700">
                                <XCircle className="h-3 w-3 mr-1" />
                                Inactive
                              </Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedUser(user);
                                    setIsPermissionModalOpen(true);
                                  }}
                                >
                                  <UserCog className="h-4 w-4 mr-2" />
                                  Edit Permissions
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit2 className="h-4 w-4 mr-2" />
                                  Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <RefreshCw className="h-4 w-4 mr-2" />
                                  Reset Password
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() =>
                                    toggleUserStatusMutation.mutate({
                                      userId: user.id,
                                      isActive: !user.isActive,
                                    })
                                  }
                                  className={user.isActive ? "text-red-600" : "text-green-600"}
                                >
                                  {user.isActive ? (
                                    <>
                                      <XCircle className="h-4 w-4 mr-2" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                      Activate
                                    </>
                                  )}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                        {/* Expanded Project View */}
                        {expandedUser === user.id && !user.permissions.projects.includes("all") && (
                          <tr className="bg-gray-50/50">
                            <td colSpan={7} className="px-4 py-3">
                              <div className="pl-14 space-y-2">
                                <p className="text-xs font-medium text-gray-500 mb-2">
                                  Assigned Projects:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {user.permissions.projects.map((projectId) => {
                                    const project = MOCK_PROJECTS.find((p) => p.id === projectId);
                                    return project ? (
                                      <Badge
                                        key={projectId}
                                        variant="outline"
                                        className="text-xs bg-white"
                                      >
                                        <FolderKanban className="h-3 w-3 mr-1 text-blue-600" />
                                        {project.name}
                                      </Badge>
                                    ) : null;
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No users found matching your filters</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite User Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-amber-600" />
              Invite New User
            </DialogTitle>
            <DialogDescription>
              Add a new team member with project-specific access controls
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <UserCog className="h-4 w-4 text-gray-500" />
                Basic Information
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    {...register("name")}
                    placeholder="e.g., Rajesh Kumar"
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500">{errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register("email")}
                    placeholder="rajesh@company.com"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">{errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">
                    Phone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    {...register("phone")}
                    placeholder="9876543210"
                    maxLength={10}
                  />
                  {errors.phone && (
                    <p className="text-sm text-red-500">{errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeId">
                    Employee ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="employeeId"
                    {...register("employeeId")}
                    placeholder="e.g., EMP001"
                  />
                  {errors.employeeId && (
                    <p className="text-sm text-red-500">{errors.employeeId.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Department & Designation */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-500" />
                Organization Details
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={watch("department")}
                    onValueChange={(val) => setValue("department", val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((dept) => (
                        <SelectItem key={dept.value} value={dept.value}>
                          {dept.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    {...register("designation")}
                    placeholder="e.g., Senior Engineer"
                  />
                  {errors.designation && (
                    <p className="text-sm text-red-500">{errors.designation.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Shield className="h-4 w-4 text-gray-500" />
                Role & Permissions
              </h4>
              <div className="space-y-2">
                <Label htmlFor="role">System Role</Label>
                <Select
                  value={selectedRole}
                  onValueChange={(val) => setValue("role", val as UserRole)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLE_DEFINITIONS).map(([key, def]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex flex-col items-start">
                          <span>{def.label}</span>
                          <span className="text-xs text-gray-500">{def.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedRole && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700">
                      {ROLE_DEFINITIONS[selectedRole].label}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {ROLE_DEFINITIONS[selectedRole].description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {ROLE_DEFINITIONS[selectedRole].defaultPermissions.slice(0, 6).map((perm) => (
                        <Badge key={perm} variant="outline" className="text-xs">
                          {perm.split(".")[0]}
                        </Badge>
                      ))}
                      {ROLE_DEFINITIONS[selectedRole].defaultPermissions.length > 6 && (
                        <Badge variant="outline" className="text-xs">
                          +{ROLE_DEFINITIONS[selectedRole].defaultPermissions.length - 6} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Project Access */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-gray-500" />
                Project Access
              </h4>
              <div className="space-y-3">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="all"
                      checked={projectAccess === "all"}
                      onChange={() => setValue("projectAccess", "all")}
                      disabled={roleDef?.canAccessAllProjects === false}
                      className="text-amber-600"
                    />
                    <span className={roleDef?.canAccessAllProjects === false ? "text-gray-400" : ""}>
                      All Projects
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="specific"
                      checked={projectAccess === "specific"}
                      onChange={() => setValue("projectAccess", "specific")}
                      className="text-amber-600"
                    />
                    <span>Specific Projects</span>
                  </label>
                </div>

                {roleDef?.canAccessAllProjects === false && projectAccess === "all" && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <p className="text-sm text-amber-800">
                      This role can only access specific projects. Please select projects below.
                    </p>
                  </div>
                )}

                {projectAccess === "specific" && (
                  <div className="border rounded-lg p-4 space-y-3 max-h-48 overflow-y-auto">
                    <p className="text-sm text-gray-500 mb-2">
                      Select projects this user can access:
                    </p>
                    {MOCK_PROJECTS.filter((p) => p.status === "active").map((project) => (
                      <label
                        key={project.id}
                        className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedProjects.includes(project.id)}
                          onCheckedChange={() => toggleProjectSelection(project.id)}
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{project.name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {project.location}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsInviteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-amber-600 hover:bg-amber-700"
                disabled={inviteUserMutation.isPending}
              >
                {inviteUserMutation.isPending ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Sending Invite...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invitation
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Permission Detail Modal */}
      <Dialog open={isPermissionModalOpen} onOpenChange={setIsPermissionModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Permissions</DialogTitle>
            <DialogDescription>
              {selectedUser && `Viewing permissions for ${selectedUser.name}`}
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-lg">
                    {selectedUser.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-medium text-lg">{selectedUser.name}</p>
                    <p className="text-gray-500">{selectedUser.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Role:</span>
                    <Badge className={cn("ml-2", getRoleBadgeColor(selectedUser.permissions.role))}>
                      {ROLE_DEFINITIONS[selectedUser.permissions.role].label}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-gray-500">Department:</span>
                    <span className="ml-2">
                      {DEPARTMENTS.find((d) => d.value === selectedUser.department)?.label}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Project Access:</span>
                    <span className="ml-2">
                      {selectedUser.permissions.projects.includes("all")
                        ? "All Projects"
                        : `${selectedUser.permissions.projects.length} Projects`}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Status:</span>
                    <Badge
                      className={cn(
                        "ml-2",
                        selectedUser.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      )}
                    >
                      {selectedUser.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Granted Permissions</h4>
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {selectedUser.permissions.permissions.map((perm) => (
                    <div
                      key={perm}
                      className="flex items-center gap-2 p-2 bg-green-50 rounded text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="text-green-800">{perm}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsPermissionModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
