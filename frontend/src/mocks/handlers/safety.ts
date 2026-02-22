import { http, HttpResponse } from "msw";
import type { Incident, SafetyAudit, PPEInventory } from "@/types";

const mockIncidents: Incident[] = [
  {
    id: "inc_001",
    projectId: "proj_001",
    companyId: "comp_001",
    incidentType: "injury",
    severity: "medium",
    description: "Worker slipped on wet surface and sustained minor ankle injury",
    location: "Tower A, Ground Floor",
    dateTime: "2024-02-15T10:30:00Z",
    reportedBy: "user_001",
    witnesses: ["worker_001", "worker_002"],
    photos: ["/uploads/incidents/inc_001_1.jpg"],
    rootCause: "Water spillage not cleaned immediately, lack of warning signs",
    correctiveAction: "Improved cleaning schedule, installed caution signs",
    status: "resolved",
    closedAt: "2024-02-20T14:00:00Z",
    createdAt: "2024-02-15T10:30:00Z",
  },
  {
    id: "inc_002",
    projectId: "proj_001",
    companyId: "comp_001",
    incidentType: "near_miss",
    severity: "high",
    description: "Unsecured material nearly fell from 3rd floor scaffolding",
    location: "Tower B, 3rd Floor",
    dateTime: "2024-02-18T14:15:00Z",
    reportedBy: "user_001",
    witnesses: ["worker_003"],
    rootCause: "Improper securing of materials on scaffolding",
    correctiveAction: "Retraining on material securing, daily inspections implemented",
    status: "action_pending",
    createdAt: "2024-02-18T14:15:00Z",
  },
  {
    id: "inc_003",
    projectId: "proj_002",
    companyId: "comp_001",
    incidentType: "property_damage",
    severity: "low",
    description: "Minor damage to boundary wall from vehicle collision",
    location: "Site Perimeter",
    dateTime: "2024-02-10T08:45:00Z",
    reportedBy: "user_001",
    rootCause: "Inadequate visibility at gate entrance",
    correctiveAction: "Mirror installed at gate, restricted access hours implemented",
    status: "resolved",
    closedAt: "2024-02-12T16:00:00Z",
    createdAt: "2024-02-10T08:45:00Z",
  },
  {
    id: "inc_004",
    projectId: "proj_001",
    companyId: "comp_001",
    incidentType: "equipment_failure",
    severity: "medium",
    description: "Concrete mixer motor overheated during operation",
    location: "Material Storage Area",
    dateTime: "2024-02-20T11:00:00Z",
    reportedBy: "user_001",
    rootCause: "Lack of preventive maintenance, overheating protection failure",
    correctiveAction: "Equipment sent for repair, maintenance schedule updated",
    status: "under_investigation",
    createdAt: "2024-02-20T11:00:00Z",
  },
  {
    id: "inc_005",
    projectId: "proj_002",
    companyId: "comp_001",
    incidentType: "injury",
    severity: "low",
    description: "Minor cut while handling construction material",
    location: "Tower C, 1st Floor",
    dateTime: "2024-02-19T09:30:00Z",
    reportedBy: "user_001",
    witnesses: ["worker_004"],
    status: "reported",
    createdAt: "2024-02-19T09:30:00Z",
  },
];

const mockSafetyAudits: SafetyAudit[] = [
  {
    id: "audit_001",
    projectId: "proj_001",
    companyId: "comp_001",
    auditType: "Monthly Safety Inspection",
    scheduledDate: "2024-03-01",
    conductedDate: "2024-03-01",
    conductedBy: "Safety Officer",
    checklistTemplate: "Standard Monthly Checklist",
    findings: [
      {
        id: "finding_001",
        description: "Fire extinguisher inspection overdue",
        severity: "major",
        correctiveAction: "Schedule immediate inspection",
        targetDate: "2024-03-05",
        status: "in_progress",
      },
      {
        id: "finding_002",
        description: "Some workers not wearing helmets in designated areas",
        severity: "minor",
        correctiveAction: "Reinforce PPE compliance training",
        targetDate: "2024-03-03",
        status: "open",
      },
    ],
    score: 85,
    status: "completed",
    nextAuditDate: "2024-04-01",
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "audit_002",
    projectId: "proj_002",
    companyId: "comp_001",
    auditType: "Quarterly EHS Audit",
    scheduledDate: "2024-03-15",
    conductedBy: "External Auditor",
    checklistTemplate: "Comprehensive EHS Checklist",
    status: "scheduled",
    createdAt: "2024-02-15T00:00:00Z",
  },
];

const mockPPEInventory: PPEInventory[] = [
  {
    id: "ppe_001",
    projectId: "proj_001",
    itemType: "Safety Helmet",
    quantityIssued: 150,
    quantityAvailable: 25,
    unitCost: 450,
    supplier: "SafetyFirst Equipment",
    expiryDate: "2027-12-31",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "ppe_002",
    projectId: "proj_001",
    itemType: "Safety Shoes",
    quantityIssued: 120,
    quantityAvailable: 15,
    unitCost: 850,
    supplier: "WorkSafe Gear",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "ppe_003",
    projectId: "proj_001",
    itemType: "Reflective Vest",
    quantityIssued: 180,
    quantityAvailable: 40,
    unitCost: 180,
    supplier: "SafetyFirst Equipment",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "ppe_004",
    projectId: "proj_001",
    itemType: "Safety Gloves",
    quantityIssued: 200,
    quantityAvailable: 80,
    unitCost: 95,
    supplier: "WorkSafe Gear",
    expiryDate: "2025-06-30",
    createdAt: "2024-01-01T00:00:00Z",
  },
];

export const safetyHandlers = [
  // Get incidents
  http.get("/api/v1/safety/incidents", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const severity = url.searchParams.get("severity");
    const status = url.searchParams.get("status");

    let filteredIncidents = [...mockIncidents];

    if (projectId) {
      filteredIncidents = filteredIncidents.filter((i) => i.projectId === projectId);
    }
    if (severity) {
      filteredIncidents = filteredIncidents.filter((i) => i.severity === severity);
    }
    if (status) {
      filteredIncidents = filteredIncidents.filter((i) => i.status === status);
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedIncidents = filteredIncidents.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedIncidents,
        total: filteredIncidents.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredIncidents.length / perPage),
      },
    });
  }),

  // Get incident by ID
  http.get("/api/v1/safety/incidents/:id", ({ params }) => {
    const incident = mockIncidents.find((i) => i.id === params.id);

    if (!incident) {
      return HttpResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: incident,
    });
  }),

  // Create incident
  http.post("/api/v1/safety/incidents", async ({ request }) => {
    const body = (await request.json()) as Partial<Incident>;

    const newIncident: Incident = {
      id: `inc_${Date.now()}`,
      companyId: "comp_001",
      status: "reported",
      createdAt: new Date().toISOString(),
      ...body,
    } as Incident;

    mockIncidents.push(newIncident);

    return HttpResponse.json({
      success: true,
      data: newIncident,
    });
  }),

  // Update incident
  http.patch("/api/v1/safety/incidents/:id", async ({ params, request }) => {
    const incidentIndex = mockIncidents.findIndex((i) => i.id === params.id);

    if (incidentIndex === -1) {
      return HttpResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Incident>;
    mockIncidents[incidentIndex] = { ...mockIncidents[incidentIndex], ...body };

    return HttpResponse.json({
      success: true,
      data: mockIncidents[incidentIndex],
    });
  }),

  // Close incident
  http.post("/api/v1/safety/incidents/:id/close", async ({ params, request }) => {
    const incidentIndex = mockIncidents.findIndex((i) => i.id === params.id);

    if (incidentIndex === -1) {
      return HttpResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const body = (await request.json()) as { rootCause?: string; correctiveAction?: string };

    mockIncidents[incidentIndex] = {
      ...mockIncidents[incidentIndex],
      status: "closed",
      closedAt: new Date().toISOString(),
      rootCause: body.rootCause || mockIncidents[incidentIndex].rootCause,
      correctiveAction: body.correctiveAction || mockIncidents[incidentIndex].correctiveAction,
    };

    return HttpResponse.json({
      success: true,
      data: mockIncidents[incidentIndex],
    });
  }),

  // Get safety audits
  http.get("/api/v1/safety/audits", ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get("projectId");

    let filteredAudits = [...mockSafetyAudits];

    if (projectId) {
      filteredAudits = filteredAudits.filter((a) => a.projectId === projectId);
    }

    return HttpResponse.json({
      success: true,
      data: filteredAudits,
    });
  }),

  // Get PPE inventory
  http.get("/api/v1/safety/ppe-inventory", ({ request }) => {
    const url = new URL(request.url);
    const projectId = url.searchParams.get("projectId");

    let filteredInventory = [...mockPPEInventory];

    if (projectId) {
      filteredInventory = filteredInventory.filter((p) => p.projectId === projectId);
    }

    return HttpResponse.json({
      success: true,
      data: filteredInventory,
    });
  }),

  // Get safety statistics
  http.get("/api/v1/safety/stats", () => {
    return HttpResponse.json({
      success: true,
      data: {
        totalIncidents: mockIncidents.length,
        openIncidents: mockIncidents.filter((i) => i.status !== "closed" && i.status !== "resolved").length,
        criticalIncidents: mockIncidents.filter((i) => i.severity === "critical").length,
        highRiskIncidents: mockIncidents.filter((i) => i.severity === "high").length,
        daysSinceLastIncident: 3,
        safetyScore: 85,
        ppeCompliance: 92,
      },
    });
  }),
];
