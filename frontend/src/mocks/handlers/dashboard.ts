import { http, HttpResponse } from "msw";
import type { UpcomingDeadline, RecentActivity, DashboardStats } from "@/types";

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

const mockUpcomingDeadlines: UpcomingDeadline[] = [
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
  {
    id: "deadline_003",
    title: "Monthly Wage Payment",
    projectName: "Sunrise Apartments",
    dueDate: "2024-03-01",
    type: "payment",
    daysRemaining: 8,
  },
  {
    id: "deadline_004",
    title: "Quarterly Safety Audit",
    projectName: "Ocean View Tower",
    dueDate: "2024-03-31",
    type: "audit",
    daysRemaining: 38,
  },
  {
    id: "deadline_005",
    title: "GST Return Filing - GSTR-3B",
    projectName: "All Projects",
    dueDate: "2024-03-20",
    type: "other",
    daysRemaining: 27,
  },
  {
    id: "deadline_006",
    title: "TDS Payment - Q4 FY 2023-24",
    projectName: "All Projects",
    dueDate: "2024-03-07",
    type: "payment",
    daysRemaining: 14,
  },
];

const mockRecentActivity: RecentActivity[] = [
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
  {
    id: "act_003",
    userName: "Finance Manager",
    action: "approved",
    entityType: "invoice",
    entityName: "INV-2024-002 - XYZ Contractors",
    timestamp: "2024-02-20T16:45:00Z",
  },
  {
    id: "act_004",
    userName: "Compliance Officer",
    action: "verified",
    entityType: "contractor",
    entityName: "ABC Construction Pvt Ltd",
    timestamp: "2024-02-20T14:20:00Z",
  },
  {
    id: "act_005",
    userName: "Project Manager",
    action: "created",
    entityType: "worker",
    entityName: "Ravi Kumar - Mason",
    timestamp: "2024-02-20T11:00:00Z",
  },
  {
    id: "act_006",
    userName: "Admin User",
    action: "updated",
    entityType: "project",
    entityName: "Green Valley Residency",
    timestamp: "2024-02-19T17:30:00Z",
  },
  {
    id: "act_007",
    userName: "Safety Officer",
    action: "reported incident",
    entityType: "incident",
    entityName: "Minor injury - Site 2",
    timestamp: "2024-02-19T15:00:00Z",
  },
  {
    id: "act_008",
    userName: "Finance Manager",
    action: "processed",
    entityType: "wage",
    entityName: "February 2024 Wages",
    timestamp: "2024-02-18T12:00:00Z",
  },
];

export const dashboardHandlers = [
  // Get dashboard stats
  http.get("/api/v1/dashboard/stats", () => {
    return HttpResponse.json({
      success: true,
      data: mockDashboardStats,
    });
  }),

  // Get upcoming deadlines
  http.get("/api/v1/dashboard/deadlines", ({ request }) => {
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get("days") || "30");

    // Filter deadlines within the specified days
    const filteredDeadlines = mockUpcomingDeadlines.filter((d) => d.daysRemaining <= days);

    return HttpResponse.json({
      success: true,
      data: filteredDeadlines,
    });
  }),

  // Get recent activity
  http.get("/api/v1/dashboard/activity", ({ request }) => {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "10");

    const limitedActivity = mockRecentActivity.slice(0, limit);

    return HttpResponse.json({
      success: true,
      data: limitedActivity,
    });
  }),

  // Get project health data for charts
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

  // Get compliance trend data
  http.get("/api/v1/dashboard/compliance-trend", () => {
    return HttpResponse.json({
      success: true,
      data: {
        labels: ["Aug 2023", "Sep 2023", "Oct 2023", "Nov 2023", "Dec 2023", "Jan 2024", "Feb 2024"],
        rera: [85, 86, 88, 89, 90, 91, 92],
        labour: [82, 83, 84, 85, 86, 87, 88],
        financial: [92, 93, 93, 94, 94, 95, 95],
        ehs: [78, 79, 80, 82, 83, 84, 85],
      },
    });
  }),

  // Get notifications
  http.get("/api/v1/dashboard/notifications", ({ request }) => {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const unreadOnly = url.searchParams.get("unreadOnly") === "true";

    const notifications = [
      {
        id: "notif_001",
        title: "RERA Filing Due Soon",
        body: "Q2 2024 RERA filing for Sunrise Apartments is due in 25 days",
        type: "compliance_alert",
        priority: "high",
        isRead: false,
        createdAt: "2024-02-21T08:00:00Z",
      },
      {
        id: "notif_002",
        title: "Contractor License Expiring",
        body: "License for ABC Construction expires in 30 days",
        type: "deadline_reminder",
        priority: "medium",
        isRead: false,
        createdAt: "2024-02-20T10:00:00Z",
      },
      {
        id: "notif_003",
        title: "Document Approval Required",
        body: "Invoice INV-2024-003 is pending your approval",
        type: "approval_required",
        priority: "medium",
        isRead: true,
        createdAt: "2024-02-19T14:00:00Z",
      },
      {
        id: "notif_004",
        title: "Safety Incident Reported",
        body: "A minor injury incident was reported at Site 2",
        type: "incident_report",
        priority: "high",
        isRead: false,
        createdAt: "2024-02-19T15:30:00Z",
      },
    ];

    let filteredNotifications = notifications;
    if (unreadOnly) {
      filteredNotifications = notifications.filter((n) => !n.isRead);
    }

    return HttpResponse.json({
      success: true,
      data: filteredNotifications.slice(0, limit),
    });
  }),

  // Mark notification as read
  http.patch("/api/v1/dashboard/notifications/:id/read", () => {
    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),
];
