import { http, HttpResponse } from "msw";
import type { Document } from "@/types";

const mockDocuments: Document[] = [
  {
    id: "doc_001",
    projectId: "proj_001",
    companyId: "comp_001",
    documentType: "rera_filing",
    title: "QPR Q1 2024 - Sunrise Apartments",
    filePath: "/uploads/documents/qpr_q1_2024.pdf",
    fileSizeBytes: 2548000,
    mimeType: "application/pdf",
    version: 1,
    status: "approved",
    folderPath: "/RERA Filings/2024",
    tags: ["QPR", "Q1", "2024"],
    uploadedBy: "user_001",
    approvedBy: "user_001",
    approvedAt: "2024-04-15T00:00:00Z",
    createdAt: "2024-04-10T00:00:00Z",
    updatedAt: "2024-04-15T00:00:00Z",
  },
  {
    id: "doc_002",
    projectId: "proj_001",
    companyId: "comp_001",
    documentType: "labour_register",
    title: "Form B - Register of Workmen - February 2024",
    filePath: "/uploads/documents/form_b_feb_2024.pdf",
    fileSizeBytes: 1250000,
    mimeType: "application/pdf",
    version: 1,
    status: "approved",
    folderPath: "/Labour/Registers/2024",
    tags: ["Form B", "Labour", "February"],
    uploadedBy: "user_001",
    approvedBy: "user_001",
    approvedAt: "2024-03-05T00:00:00Z",
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-03-05T00:00:00Z",
  },
  {
    id: "doc_003",
    projectId: "proj_001",
    companyId: "comp_001",
    documentType: "contract",
    title: "Agreement with Contractor - ABC Builders",
    filePath: "/uploads/documents/contract_abc_builders.pdf",
    fileSizeBytes: 5840000,
    mimeType: "application/pdf",
    version: 2,
    status: "approved",
    folderPath: "/Contracts",
    tags: ["Contract", "ABC Builders"],
    uploadedBy: "user_001",
    approvedBy: "user_001",
    approvedAt: "2024-01-20T00:00:00Z",
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
  },
  {
    id: "doc_004",
    projectId: "proj_002",
    companyId: "comp_001",
    documentType: "invoice",
    title: "Invoice - Steel Purchase - March 2024",
    filePath: "/uploads/documents/invoice_steel_march.pdf",
    fileSizeBytes: 850000,
    mimeType: "application/pdf",
    version: 1,
    status: "pending_approval",
    folderPath: "/Invoices/2024",
    tags: ["Invoice", "Steel", "March"],
    uploadedBy: "user_001",
    createdAt: "2024-03-15T00:00:00Z",
    updatedAt: "2024-03-15T00:00:00Z",
  },
  {
    id: "doc_005",
    projectId: "proj_002",
    companyId: "comp_001",
    documentType: "photo",
    title: "Site Progress Photo - Tower A - 15 Mar 2024",
    filePath: "/uploads/documents/site_photo_tower_a.jpg",
    fileSizeBytes: 3200000,
    mimeType: "image/jpeg",
    version: 1,
    status: "approved",
    folderPath: "/Photos/2024/March",
    tags: ["Progress", "Tower A", "March"],
    uploadedBy: "user_001",
    approvedBy: "user_001",
    approvedAt: "2024-03-16T00:00:00Z",
    createdAt: "2024-03-15T00:00:00Z",
    updatedAt: "2024-03-16T00:00:00Z",
  },
  {
    id: "doc_006",
    companyId: "comp_001",
    documentType: "compliance_certificate",
    title: "Fire Safety Certificate - 2024",
    filePath: "/uploads/documents/fire_safety_cert.pdf",
    fileSizeBytes: 2100000,
    mimeType: "application/pdf",
    version: 1,
    status: "approved",
    folderPath: "/Compliance/Certificates",
    tags: ["Fire Safety", "Certificate", "2024"],
    uploadedBy: "user_001",
    approvedBy: "user_001",
    approvedAt: "2024-02-01T00:00:00Z",
    createdAt: "2024-01-25T00:00:00Z",
    updatedAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "doc_007",
    projectId: "proj_001",
    companyId: "comp_001",
    documentType: "safety_report",
    title: "Monthly Safety Audit - February 2024",
    filePath: "/uploads/documents/safety_audit_feb.pdf",
    fileSizeBytes: 1800000,
    mimeType: "application/pdf",
    version: 1,
    status: "pending_approval",
    folderPath: "/Safety/Audits/2024",
    tags: ["Safety", "Audit", "February"],
    uploadedBy: "user_001",
    createdAt: "2024-03-05T00:00:00Z",
    updatedAt: "2024-03-05T00:00:00Z",
  },
];

export const documentHandlers = [
  // Get documents
  http.get("/api/v1/documents", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const documentType = url.searchParams.get("documentType");
    const status = url.searchParams.get("status");
    const folderPath = url.searchParams.get("folderPath");
    const search = url.searchParams.get("search");

    let filteredDocs = [...mockDocuments];

    if (projectId) {
      filteredDocs = filteredDocs.filter((d) => d.projectId === projectId);
    }
    if (documentType) {
      filteredDocs = filteredDocs.filter((d) => d.documentType === documentType);
    }
    if (status) {
      filteredDocs = filteredDocs.filter((d) => d.status === status);
    }
    if (folderPath) {
      filteredDocs = filteredDocs.filter((d) => d.folderPath?.startsWith(folderPath));
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filteredDocs = filteredDocs.filter(
        (d) =>
          d.title.toLowerCase().includes(searchLower) ||
          d.tags?.some((t) => t.toLowerCase().includes(searchLower))
      );
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedDocs = filteredDocs.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedDocs,
        total: filteredDocs.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredDocs.length / perPage),
      },
    });
  }),

  // Get document by ID
  http.get("/api/v1/documents/:id", ({ params }) => {
    const document = mockDocuments.find((d) => d.id === params.id);

    if (!document) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: document,
    });
  }),

  // Upload document (mock - creates metadata entry)
  http.post("/api/v1/documents", async ({ request }) => {
    const body = (await request.json()) as Partial<Document>;

    const newDocument: Document = {
      id: `doc_${Date.now()}`,
      companyId: "comp_001",
      status: "draft",
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...body,
    } as Document;

    mockDocuments.push(newDocument);

    return HttpResponse.json({
      success: true,
      data: newDocument,
    });
  }),

  // Update document
  http.patch("/api/v1/documents/:id", async ({ params, request }) => {
    const docIndex = mockDocuments.findIndex((d) => d.id === params.id);

    if (docIndex === -1) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Document>;
    mockDocuments[docIndex] = {
      ...mockDocuments[docIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: mockDocuments[docIndex],
    });
  }),

  // Delete document
  http.delete("/api/v1/documents/:id", ({ params }) => {
    const docIndex = mockDocuments.findIndex((d) => d.id === params.id);

    if (docIndex === -1) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    mockDocuments.splice(docIndex, 1);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),

  // Approve document
  http.post("/api/v1/documents/:id/approve", async ({ params, request }) => {
    const docIndex = mockDocuments.findIndex((d) => d.id === params.id);

    if (docIndex === -1) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await request.json();

    mockDocuments[docIndex] = {
      ...mockDocuments[docIndex],
      status: "approved",
      approvedBy: "user_001",
      approvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: mockDocuments[docIndex],
    });
  }),

  // Reject document
  http.post("/api/v1/documents/:id/reject", async ({ params, request }) => {
    const docIndex = mockDocuments.findIndex((d) => d.id === params.id);

    if (docIndex === -1) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await request.json();

    mockDocuments[docIndex] = {
      ...mockDocuments[docIndex],
      status: "rejected",
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: mockDocuments[docIndex],
    });
  }),

  // Get document versions
  http.get("/api/v1/documents/:id/versions", ({ params }) => {
    const document = mockDocuments.find((d) => d.id === params.id);

    if (!document) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: [
        {
          id: document.id,
          version: document.version,
          filePath: document.filePath,
          fileSizeBytes: document.fileSizeBytes,
          uploadedBy: document.uploadedBy,
          createdAt: document.createdAt,
        },
      ],
    });
  }),

  // Get folder structure
  http.get("/api/v1/documents/folders", () => {
    return HttpResponse.json({
      success: true,
      data: [
        { path: "/", name: "Root" },
        { path: "/RERA Filings", name: "RERA Filings" },
        { path: "/RERA Filings/2024", name: "2024" },
        { path: "/Labour", name: "Labour" },
        { path: "/Labour/Registers", name: "Registers" },
        { path: "/Labour/Registers/2024", name: "2024" },
        { path: "/Contracts", name: "Contracts" },
        { path: "/Invoices", name: "Invoices" },
        { path: "/Invoices/2024", name: "2024" },
        { path: "/Photos", name: "Photos" },
        { path: "/Photos/2024", name: "2024" },
        { path: "/Photos/2024/March", name: "March" },
        { path: "/Compliance", name: "Compliance" },
        { path: "/Compliance/Certificates", name: "Certificates" },
        { path: "/Safety", name: "Safety" },
        { path: "/Safety/Audits", name: "Audits" },
        { path: "/Safety/Audits/2024", name: "2024" },
      ],
    });
  }),
];
