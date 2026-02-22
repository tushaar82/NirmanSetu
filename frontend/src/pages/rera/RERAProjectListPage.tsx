import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Filter,
  Plus,
  Building2,
  FileText,
  CheckCircle,
  AlertCircle,
  MoreVertical,
  ArrowUpDown,
} from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project, ComplianceStatus } from "@/types";

interface ProjectWithCompliance extends Project {
  complianceStatus?: ComplianceStatus;
}

export function RERAProjectListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ["projects", "list"],
    queryFn: () => projectsApi.getProjects({ page: 1, perPage: 100 }),
  });

  // Projects with mock compliance status for demo
  const projects: ProjectWithCompliance[] =
    projectsData?.data.data.map((project) => ({
      ...project,
      complianceStatus: ["compliant", "at_risk", "overdue", "pending"][
        Math.floor(Math.random() * 4)
      ] as ComplianceStatus,
    })) || [];

  // Filter projects
  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.reraProjectId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getComplianceStatusBadge = (status?: ComplianceStatus) => {
    if (!status) {
      return (
        <Badge variant="secondary" className="bg-gray-100 text-gray-600">
          Unknown
        </Badge>
      );
    }

    const statusColors: Record<string, string> = {
      compliant: "bg-green-100 text-green-800",
      at_risk: "bg-yellow-100 text-yellow-800",
      overdue: "bg-red-100 text-red-800",
      pending: "bg-blue-100 text-blue-800",
    };

    return (
      <Badge
        variant="secondary"
        className={cn("capitalize", statusColors[status] || "bg-gray-100")}
      >
        {status.replace("_", " ")}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">RERA Studio</h1>
          <p className="text-gray-500 mt-1">
            Manage RERA registrations and quarterly progress reports
          </p>
        </div>
        <Button className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          New QPR Filing
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-gray-500">Total Projects</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {projects.length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="text-sm text-gray-500">Compliant</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {
              projects.filter((p) => p.complianceStatus === "compliant")
                .length
            }
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-gray-500">Pending</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {
              projects.filter((p) => p.complianceStatus === "pending")
                .length
            }
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="text-sm text-gray-500">At Risk/Overdue</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {
              projects.filter(
                (p) =>
                  p.complianceStatus === "at_risk" ||
                  p.complianceStatus === "overdue"
              ).length
            }
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search projects by name or RERA ID..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All Status</option>
            <option value="planning">Planning</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </select>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button className="flex items-center gap-1 hover:text-gray-700">
                    Project Name
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RERA ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Compliance
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="animate-pulse h-12 bg-gray-100 rounded" />
                    </td>
                  </tr>
                ))
              ) : filteredProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    <Building2 className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-2">No projects found</p>
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {project.name}
                        </p>
                        <p className="text-xs text-gray-500">ID: {project.id.slice(0, 8)}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        {project.reraProjectId}
                      </code>
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "capitalize",
                          project.status === "ongoing"
                            ? "bg-green-100 text-green-800"
                            : project.status === "completed"
                            ? "bg-blue-100 text-blue-800"
                            : project.status === "on_hold"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        )}
                      >
                        {project.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      {getComplianceStatusBadge(project.complianceStatus)}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-gray-500">
                        {new Date(project.startDate).toLocaleDateString("en-IN")}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <FileText className="h-4 w-4 mr-1" />
                          QPR
                        </Button>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
