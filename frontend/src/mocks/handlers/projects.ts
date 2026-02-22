import { http, HttpResponse } from "msw";
import type { Project, DashboardStats, Address, ProjectType } from "@/types";

const mockProjects: Project[] = [
  {
    id: "proj_001",
    companyId: "comp_001",
    reraProjectId: "RERA-MH-12345",
    name: "Sunrise Apartments",
    location: {
      street: "123 Main Road",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      country: "India",
      latitude: 19.076,
      longitude: 72.8777,
    },
    projectType: "residential",
    startDate: "2024-01-15",
    expectedCompletion: "2026-12-31",
    totalUnits: 120,
    totalAreaSqft: 150000,
    status: "ongoing",
    complianceScore: 92,
    createdBy: "user_001",
    createdAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "proj_002",
    companyId: "comp_001",
    reraProjectId: "RERA-MH-67890",
    name: "Green Valley Residency",
    location: {
      street: "456 Park Avenue",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      country: "India",
      latitude: 18.5204,
      longitude: 73.8567,
    },
    projectType: "residential",
    startDate: "2024-03-01",
    expectedCompletion: "2027-06-30",
    totalUnits: 80,
    totalAreaSqft: 100000,
    status: "ongoing",
    complianceScore: 88,
    createdBy: "user_001",
    createdAt: "2024-02-20T00:00:00Z",
  },
  {
    id: "proj_003",
    companyId: "comp_001",
    reraProjectId: "RERA-MH-11111",
    name: "Ocean View Tower",
    location: {
      street: "789 Beach Road",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
      country: "India",
      latitude: 19.1136,
      longitude: 72.8697,
    },
    projectType: "commercial",
    startDate: "2023-06-01",
    expectedCompletion: "2025-12-31",
    totalUnits: 50,
    totalAreaSqft: 200000,
    status: "ongoing",
    complianceScore: 95,
    createdBy: "user_001",
    createdAt: "2023-05-15T00:00:00Z",
  },
];

const mockDashboardStats: DashboardStats = {
  totalProjects: 3,
  compliantProjects: 2,
  atRiskProjects: 1,
  overdueProjects: 0,
  reraComplianceScore: 92,
  labourComplianceScore: 88,
  financialComplianceScore: 95,
  ehsSafetyScore: 85,
  contractorComplianceRate: 90,
  overallHealthScore: 90,
};

export const projectHandlers = [
  // Get all projects
  http.get("/api/v1/projects", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedProjects = mockProjects.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedProjects,
        total: mockProjects.length,
        page,
        perPage,
        totalPages: Math.ceil(mockProjects.length / perPage),
      },
    });
  }),

  // Get project by ID
  http.get("/api/v1/projects/:id", ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.id);
    
    if (!project) {
      return HttpResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: project,
    });
  }),

  // Get dashboard stats
  http.get("/api/v1/dashboard/stats", () => {
    return HttpResponse.json({
      success: true,
      data: mockDashboardStats,
    });
  }),

  // Get project compliance summary
  http.get("/api/v1/projects/:id/compliance-summary", ({ params }) => {
    const project = mockProjects.find((p) => p.id === params.id);

    if (!project) {
      return HttpResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: {
        overallScore: project.complianceScore || 90,
        reraScore: 92,
        labourScore: 88,
        financialScore: 95,
        ehsScore: 85,
        status: project.status,
      },
    });
  }),

  // Create project
  http.post("/api/v1/projects", async ({ request }) => {
    const body = (await request.json()) as {
      reraProjectId: string;
      name: string;
      location: Record<string, string | number>;
      projectType: string;
      startDate: string;
      expectedCompletion: string;
      totalUnits: number;
      totalAreaSqft: number;
    };

    const newProject: Project = {
      id: `proj_${Date.now()}`,
      companyId: "comp_001",
      reraProjectId: body.reraProjectId,
      name: body.name,
      location: body.location as unknown as Address & { latitude?: number; longitude?: number },
      projectType: body.projectType as ProjectType,
      startDate: body.startDate,
      expectedCompletion: body.expectedCompletion,
      totalUnits: body.totalUnits,
      totalAreaSqft: body.totalAreaSqft,
      status: "planning",
      complianceScore: 100,
      createdBy: "user_001",
      createdAt: new Date().toISOString(),
    };

    mockProjects.push(newProject);

    return HttpResponse.json({
      success: true,
      data: newProject,
    });
  }),

  // Update project
  http.patch("/api/v1/projects/:id", async ({ params, request }) => {
    const projectIndex = mockProjects.findIndex((p) => p.id === params.id);

    if (projectIndex === -1) {
      return HttpResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Project>;
    mockProjects[projectIndex] = { ...mockProjects[projectIndex], ...body };

    return HttpResponse.json({
      success: true,
      data: mockProjects[projectIndex],
    });
  }),

  // Delete project
  http.delete("/api/v1/projects/:id", ({ params }) => {
    const projectIndex = mockProjects.findIndex((p) => p.id === params.id);

    if (projectIndex === -1) {
      return HttpResponse.json({ error: "Project not found" }, { status: 404 });
    }

    mockProjects.splice(projectIndex, 1);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),

  // Get upcoming deadlines
  http.get("/api/v1/dashboard/deadlines", ({ request }) => {
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get("days") || "30");

    const deadlines = [
      {
        id: "deadline_001",
        title: "Q2 2024 RERA Filing",
        projectName: "Sunrise Apartments",
        dueDate: "2024-07-15",
        type: "rera_filing",
        daysRemaining: 25,
      },
      {
        id: "deadline_002",
        title: "Contractor License Renewal",
        projectName: "Green Valley Residency",
        dueDate: "2024-06-01",
        type: "license_renewal",
        daysRemaining: 10,
      },
    ];

    return HttpResponse.json({
      success: true,
      data: deadlines.filter((d) => d.daysRemaining <= days),
    });
  }),

  // Get recent activity
  http.get("/api/v1/dashboard/activity", ({ request }) => {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "10");

    const activities = [
      {
        id: "act_001",
        userName: "Admin User",
        action: "uploaded",
        entityType: "document",
        entityName: "Q1 2024 RERA Filing",
        timestamp: "2024-02-21T10:30:00Z",
      },
      {
        id: "act_002",
        userName: "Site Engineer",
        action: "marked attendance for",
        entityType: "project",
        entityName: "Sunrise Apartments",
        timestamp: "2024-02-21T09:15:00Z",
      },
    ];

    return HttpResponse.json({
      success: true,
      data: activities.slice(0, limit),
    });
  }),

  // Get project health data
  http.get("/api/v1/dashboard/project-health", () => {
    return HttpResponse.json({
      success: true,
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        compliant: [2, 2, 3, 3, 3, 3],
        atRisk: [1, 1, 0, 0, 1, 1],
        overdue: [0, 0, 0, 0, 0, 0],
      },
    });
  }),
];
