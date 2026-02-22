import { http, HttpResponse } from "msw";
import type { ReraFiling, ReraPhoto } from "@/types";

const mockReraFilings: ReraFiling[] = [
  {
    id: "filing_001",
    projectId: "proj_001",
    quarter: 1,
    year: 2024,
    formType: "QPR",
    constructionProgressPercent: 45,
    financialProgressPercent: 42,
    escrowUtilizationPercent: 38,
    unitsSold: 45,
    areaSoldSqft: 65000,
    revenueRealizedInr: 65000000,
    complianceStatus: "compliant",
    filedDate: "2024-04-15",
    acknowledgmentNumber: "ACK-RERA-2024-Q1-001",
    createdBy: "user_001",
    photos: [],
    createdAt: "2024-04-10T00:00:00Z",
    updatedAt: "2024-04-15T00:00:00Z",
  },
  {
    id: "filing_002",
    projectId: "proj_001",
    quarter: 2,
    year: 2024,
    formType: "QPR",
    constructionProgressPercent: 62,
    financialProgressPercent: 58,
    escrowUtilizationPercent: 52,
    unitsSold: 58,
    areaSoldSqft: 78000,
    revenueRealizedInr: 78000000,
    complianceStatus: "compliant",
    createdBy: "user_001",
    photos: [],
    createdAt: "2024-07-10T00:00:00Z",
    updatedAt: "2024-07-10T00:00:00Z",
  },
  {
    id: "filing_003",
    projectId: "proj_002",
    quarter: 1,
    year: 2024,
    formType: "QPR",
    constructionProgressPercent: 30,
    financialProgressPercent: 28,
    escrowUtilizationPercent: 25,
    unitsSold: 20,
    areaSoldSqft: 28000,
    revenueRealizedInr: 32000000,
    complianceStatus: "at_risk",
    createdBy: "user_001",
    photos: [],
    createdAt: "2024-04-12T00:00:00Z",
    updatedAt: "2024-04-12T00:00:00Z",
  },
  {
    id: "filing_004",
    projectId: "proj_003",
    quarter: 4,
    year: 2023,
    formType: "QPR",
    constructionProgressPercent: 85,
    financialProgressPercent: 82,
    escrowUtilizationPercent: 78,
    unitsSold: 40,
    areaSoldSqft: 160000,
    revenueRealizedInr: 180000000,
    complianceStatus: "compliant",
    filedDate: "2024-01-15",
    acknowledgmentNumber: "ACK-RERA-2023-Q4-003",
    createdBy: "user_001",
    photos: [],
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
];

const mockReraPhotos: ReraPhoto[] = [
  {
    id: "photo_001",
    filingId: "filing_001",
    photoType: "site_overview",
    filePath: "/uploads/rera/site_overview_1.jpg",
    thumbnailPath: "/uploads/rera/thumbs/site_overview_1.jpg",
    uploadedAt: "2024-04-10T10:00:00Z",
    metadata: { lat: 19.076, lng: 72.8777 },
  },
  {
    id: "photo_002",
    filingId: "filing_001",
    photoType: "construction_progress",
    filePath: "/uploads/rera/progress_1.jpg",
    thumbnailPath: "/uploads/rera/thumbs/progress_1.jpg",
    uploadedAt: "2024-04-10T10:05:00Z",
    metadata: { lat: 19.076, lng: 72.8777 },
  },
];

export const reraHandlers = [
  // Get all RERA filings for a project
  http.get("/api/v1/rera/projects/:projectId/filings", ({ params, request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");

    const projectFilings = mockReraFilings.filter((f) => f.projectId === params.projectId);

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedFilings = projectFilings.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedFilings,
        total: projectFilings.length,
        page,
        perPage,
        totalPages: Math.ceil(projectFilings.length / perPage),
      },
    });
  }),

  // Get a single RERA filing
  http.get("/api/v1/rera/filings/:filingId", ({ params }) => {
    const filing = mockReraFilings.find((f) => f.id === params.filingId);

    if (!filing) {
      return HttpResponse.json({ error: "Filing not found" }, { status: 404 });
    }

    // Attach photos
    const photos = mockReraPhotos.filter((p) => p.filingId === params.filingId);

    return HttpResponse.json({
      success: true,
      data: { ...filing, photos },
    });
  }),

  // Create a new RERA filing
  http.post("/api/v1/rera/projects/:projectId/filings", async ({ params, request }) => {
    const body = (await request.json()) as Partial<ReraFiling>;

    const newFiling: ReraFiling = {
      id: `filing_${Date.now()}`,
      projectId: params.projectId as string,
      complianceStatus: "pending",
      createdBy: "user_001",
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...body,
    } as ReraFiling;

    mockReraFilings.push(newFiling);

    return HttpResponse.json({
      success: true,
      data: newFiling,
    });
  }),

  // Update a RERA filing
  http.patch("/api/v1/rera/filings/:filingId", async ({ params, request }) => {
    const filingIndex = mockReraFilings.findIndex((f) => f.id === params.filingId);

    if (filingIndex === -1) {
      return HttpResponse.json({ error: "Filing not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<ReraFiling>;
    mockReraFilings[filingIndex] = {
      ...mockReraFilings[filingIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: mockReraFilings[filingIndex],
    });
  }),

  // Submit a filing for approval
  http.post("/api/v1/rera/filings/:filingId/submit", ({ params }) => {
    const filingIndex = mockReraFilings.findIndex((f) => f.id === params.filingId);

    if (filingIndex === -1) {
      return HttpResponse.json({ error: "Filing not found" }, { status: 404 });
    }

    mockReraFilings[filingIndex] = {
      ...mockReraFilings[filingIndex],
      complianceStatus: "compliant",
      filedDate: new Date().toISOString().split("T")[0],
      acknowledgmentNumber: `ACK-RERA-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: mockReraFilings[filingIndex],
    });
  }),

  // Generate PDF for filing
  http.post("/api/v1/rera/filings/:filingId/generate-pdf", ({ params }) => {
    const filing = mockReraFilings.find((f) => f.id === params.filingId);

    if (!filing) {
      return HttpResponse.json({ error: "Filing not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: {
        taskId: `task_${Date.now()}`,
        status: "completed",
        downloadUrl: `/api/v1/rera/filings/${params.filingId}/pdf`,
      },
    });
  }),

  // Get PDF status
  http.get("/api/v1/rera/filings/:filingId/pdf-status", ({ params }) => {
    return HttpResponse.json({
      success: true,
      data: {
        taskId: `task_${params.filingId}`,
        status: "completed",
        downloadUrl: `/api/v1/rera/filings/${params.filingId}/pdf`,
      },
    });
  }),

  // Check escrow compliance
  http.get("/api/v1/rera/projects/:projectId/escrow-check", ({ request }) => {
    const url = new URL(request.url);
    const percentage = parseFloat(url.searchParams.get("percentage") || "70");

    let alertLevel: "green" | "amber" | "red" = "green";
    let message = "Escrow utilization is within acceptable limits";

    if (percentage > 90) {
      alertLevel = "red";
      message = "CRITICAL: Escrow utilization exceeds 90%. Immediate action required.";
    } else if (percentage > 75) {
      alertLevel = "amber";
      message = "WARNING: Escrow utilization above 75%. Monitor closely.";
    }

    return HttpResponse.json({
      success: true,
      data: {
        compliant: percentage <= 75,
        percentage,
        alertLevel,
        message,
      },
    });
  }),

  // Upload RERA photo
  http.post("/api/v1/rera/filings/:filingId/photos", async ({ params, request }) => {
    const body = (await request.json()) as Partial<ReraPhoto>;

    const newPhoto: ReraPhoto = {
      id: `photo_${Date.now()}`,
      filingId: params.filingId as string,
      photoType: body.photoType || "site_overview",
      filePath: body.filePath || "/uploads/rera/photo.jpg",
      thumbnailPath: body.thumbnailPath || "/uploads/rera/thumbs/photo.jpg",
      uploadedAt: new Date().toISOString(),
      metadata: body.metadata,
    };

    mockReraPhotos.push(newPhoto);

    // Update filing with photo reference
    const filingIndex = mockReraFilings.findIndex((f) => f.id === params.filingId);
    if (filingIndex !== -1) {
      mockReraFilings[filingIndex].photos.push(newPhoto);
    }

    return HttpResponse.json({
      success: true,
      data: newPhoto,
    });
  }),

  // Delete RERA photo
  http.delete("/api/v1/rera/photos/:photoId", ({ params }) => {
    const photoIndex = mockReraPhotos.findIndex((p) => p.id === params.photoId);

    if (photoIndex === -1) {
      return HttpResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    mockReraPhotos.splice(photoIndex, 1);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),
];
