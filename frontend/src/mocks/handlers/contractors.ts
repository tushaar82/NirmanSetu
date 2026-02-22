import { http, HttpResponse } from "msw";
import type { Contractor } from "@/types";

const mockContractors: Contractor[] = [
  {
    id: "cont_001",
    companyId: "comp_001",
    name: "ABC Construction Pvt Ltd",
    licenseNumber: "LIC-MH-2019-001",
    licenseValidFrom: "2023-01-01",
    licenseValidTo: "2025-12-31",
    licenseAuthority: "Maharashtra Real Estate Regulatory Authority",
    contactDetails: {
      email: "contact@abcconstruction.com",
      phone: "+91-98765-43210",
      address: {
        street: "123 Builder's Lane, Andheri East",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400069",
        country: "India",
      },
    },
    pfCode: "MH/BAN/12345",
    esiCode: "31-12345-123",
    gstin: "27AABCU9603R1ZX",
    pan: "AABCU9603R",
    status: "active",
    complianceScore: 92,
    documents: [
      {
        id: "doc_cont_001",
        contractorId: "cont_001",
        documentType: "license",
        filePath: "/uploads/contractors/cont_001_license.pdf",
        documentNumber: "LIC-MH-2019-001",
        validFrom: "2023-01-01",
        validTo: "2025-12-31",
        verificationStatus: "verified",
        createdAt: "2023-01-01T00:00:00Z",
      },
      {
        id: "doc_cont_002",
        contractorId: "cont_001",
        documentType: "gst",
        filePath: "/uploads/contractors/cont_001_gst.pdf",
        documentNumber: "27AABCU9603R1ZX",
        verificationStatus: "verified",
        aiConfidenceScore: 0.98,
        verifiedBy: "user_001",
        createdAt: "2023-01-01T00:00:00Z",
      },
      {
        id: "doc_cont_003",
        contractorId: "cont_001",
        documentType: "pf",
        filePath: "/uploads/contractors/cont_001_pf.pdf",
        documentNumber: "MH/BAN/12345",
        verificationStatus: "verified",
        createdAt: "2023-01-01T00:00:00Z",
      },
    ],
    createdAt: "2023-01-01T00:00:00Z",
  },
  {
    id: "cont_002",
    companyId: "comp_001",
    name: "XYZ Infrastructure Solutions",
    licenseNumber: "LIC-MH-2020-045",
    licenseValidFrom: "2023-06-01",
    licenseValidTo: "2026-05-31",
    licenseAuthority: "Maharashtra Real Estate Regulatory Authority",
    contactDetails: {
      email: "info@xyzinfra.com",
      phone: "+91-98765-12345",
      address: {
        street: "456 Industrial Zone, Thane West",
        city: "Thane",
        state: "Maharashtra",
        pincode: "400601",
        country: "India",
      },
    },
    pfCode: "MH/THA/56789",
    esiCode: "31-56789-456",
    gstin: "27AADFX1234R1ZV",
    pan: "AADFX1234R",
    status: "active",
    complianceScore: 88,
    documents: [
      {
        id: "doc_cont_004",
        contractorId: "cont_002",
        documentType: "license",
        filePath: "/uploads/contractors/cont_002_license.pdf",
        documentNumber: "LIC-MH-2020-045",
        validFrom: "2023-06-01",
        validTo: "2026-05-31",
        verificationStatus: "verified",
        createdAt: "2023-06-01T00:00:00Z",
      },
      {
        id: "doc_cont_005",
        contractorId: "cont_002",
        documentType: "insurance",
        filePath: "/uploads/contractors/cont_002_insurance.pdf",
        documentNumber: "INS-2024-1234",
        validFrom: "2024-01-01",
        validTo: "2024-12-31",
        verificationStatus: "verified",
        createdAt: "2024-01-01T00:00:00Z",
      },
    ],
    createdAt: "2023-06-01T00:00:00Z",
  },
  {
    id: "cont_003",
    companyId: "comp_001",
    name: "Elite Builders & Contractors",
    licenseNumber: "LIC-MH-2018-089",
    licenseValidFrom: "2022-04-01",
    licenseValidTo: "2025-03-31",
    licenseAuthority: "Maharashtra Real Estate Regulatory Authority",
    contactDetails: {
      email: "admin@elitebuilders.com",
      phone: "+91-98765-67890",
      address: {
        street: "789 Construction Hub, Vashi",
        city: "Navi Mumbai",
        state: "Maharashtra",
        pincode: "400703",
        country: "India",
      },
    },
    gstin: "27AADEX5678R1ZT",
    pan: "AADEX5678R",
    status: "under_review",
    complianceScore: 75,
    documents: [
      {
        id: "doc_cont_006",
        contractorId: "cont_003",
        documentType: "license",
        filePath: "/uploads/contractors/cont_003_license.pdf",
        documentNumber: "LIC-MH-2018-089",
        validFrom: "2022-04-01",
        validTo: "2025-03-31",
        verificationStatus: "pending",
        createdAt: "2024-02-01T00:00:00Z",
      },
    ],
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "cont_004",
    companyId: "comp_001",
    name: "Metro Civil Works",
    licenseNumber: "LIC-MH-2021-156",
    licenseValidFrom: "2023-01-01",
    licenseValidTo: "2024-12-31",
    licenseAuthority: "Maharashtra Real Estate Regulatory Authority",
    contactDetails: {
      email: "operations@metrocivil.com",
      phone: "+91-98765-98765",
      address: {
        street: "321 Highway Plaza, Pune Road",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411001",
        country: "India",
      },
    },
    pfCode: "MH/PUN/98765",
    esiCode: "31-98765-789",
    gstin: "27AADFZ9876R1ZQ",
    pan: "AADFZ9876R",
    status: "active",
    complianceScore: 95,
    documents: [
      {
        id: "doc_cont_007",
        contractorId: "cont_004",
        documentType: "license",
        filePath: "/uploads/contractors/cont_004_license.pdf",
        documentNumber: "LIC-MH-2021-156",
        validFrom: "2023-01-01",
        validTo: "2024-12-31",
        verificationStatus: "verified",
        createdAt: "2023-01-01T00:00:00Z",
      },
      {
        id: "doc_cont_008",
        contractorId: "cont_004",
        documentType: "safety",
        filePath: "/uploads/contractors/cont_004_safety.pdf",
        documentNumber: "SFT-2024-567",
        validFrom: "2024-01-01",
        validTo: "2024-12-31",
        verificationStatus: "verified",
        createdAt: "2024-01-01T00:00:00Z",
      },
    ],
    createdAt: "2023-01-01T00:00:00Z",
  },
  {
    id: "cont_005",
    companyId: "comp_001",
    name: "Unreliable Contractors Ltd",
    licenseNumber: "LIC-MH-2017-234",
    licenseValidFrom: "2021-01-01",
    licenseValidTo: "2023-12-31",
    licenseAuthority: "Maharashtra Real Estate Regulatory Authority",
    contactDetails: {
      email: "contact@unreliable.com",
      phone: "+91-98765-11111",
      address: {
        street: "555 Old Industrial Area",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400010",
        country: "India",
      },
    },
    status: "blacklisted",
    complianceScore: 35,
    documents: [
      {
        id: "doc_cont_009",
        contractorId: "cont_005",
        documentType: "license",
        filePath: "/uploads/contractors/cont_005_license.pdf",
        documentNumber: "LIC-MH-2017-234",
        validFrom: "2021-01-01",
        validTo: "2023-12-31",
        verificationStatus: "rejected",
        createdAt: "2023-12-01T00:00:00Z",
      },
    ],
    createdAt: "2021-01-01T00:00:00Z",
  },
];

export const contractorHandlers = [
  // Get all contractors
  http.get("/api/v1/contractors", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search");

    let filteredContractors = [...mockContractors];

    if (status) {
      filteredContractors = filteredContractors.filter((c) => c.status === status);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filteredContractors = filteredContractors.filter(
        (c) =>
          c.name.toLowerCase().includes(searchLower) ||
          c.licenseNumber.toLowerCase().includes(searchLower)
      );
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedContractors = filteredContractors.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedContractors,
        total: filteredContractors.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredContractors.length / perPage),
      },
    });
  }),

  // Get contractor by ID
  http.get("/api/v1/contractors/:id", ({ params }) => {
    const contractor = mockContractors.find((c) => c.id === params.id);

    if (!contractor) {
      return HttpResponse.json({ error: "Contractor not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: contractor,
    });
  }),

  // Create contractor
  http.post("/api/v1/contractors", async ({ request }) => {
    const body = (await request.json()) as Partial<Contractor>;

    const newContractor: Contractor = {
      id: `cont_${Date.now()}`,
      companyId: "comp_001",
      status: "active",
      complianceScore: 0,
      documents: [],
      createdAt: new Date().toISOString(),
      ...body,
    } as Contractor;

    mockContractors.push(newContractor);

    return HttpResponse.json({
      success: true,
      data: newContractor,
    });
  }),

  // Update contractor
  http.patch("/api/v1/contractors/:id", async ({ params, request }) => {
    const contractorIndex = mockContractors.findIndex((c) => c.id === params.id);

    if (contractorIndex === -1) {
      return HttpResponse.json({ error: "Contractor not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Contractor>;
    mockContractors[contractorIndex] = { ...mockContractors[contractorIndex], ...body };

    return HttpResponse.json({
      success: true,
      data: mockContractors[contractorIndex],
    });
  }),

  // Delete contractor
  http.delete("/api/v1/contractors/:id", ({ params }) => {
    const contractorIndex = mockContractors.findIndex((c) => c.id === params.id);

    if (contractorIndex === -1) {
      return HttpResponse.json({ error: "Contractor not found" }, { status: 404 });
    }

    mockContractors.splice(contractorIndex, 1);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),

  // Verify contractor document
  http.post("/api/v1/contractors/:id/documents/:docId/verify", async ({ params, request }) => {
    const contractor = mockContractors.find((c) => c.id === params.id);

    if (!contractor) {
      return HttpResponse.json({ error: "Contractor not found" }, { status: 404 });
    }

    const document = contractor.documents.find((d) => d.id === params.docId);

    if (!document) {
      return HttpResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const body = (await request.json()) as { status: "verified" | "rejected"; aiConfidence?: number };

    document.verificationStatus = body.status;
    document.verifiedBy = "user_001";
    document.aiConfidenceScore = body.aiConfidence || 0.95;

    return HttpResponse.json({
      success: true,
      data: document,
    });
  }),

  // Upload contractor document
  http.post("/api/v1/contractors/:id/documents", async ({ params, request }) => {
    const contractor = mockContractors.find((c) => c.id === params.id);

    if (!contractor) {
      return HttpResponse.json({ error: "Contractor not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      documentType: string;
      documentNumber?: string;
      filePath: string;
      validFrom?: string;
      validTo?: string;
    };

    const newDocument = {
      id: `doc_cont_${Date.now()}`,
      contractorId: params.id as string,
      documentType: body.documentType as
        | "license"
        | "insurance"
        | "gst"
        | "pan"
        | "pf"
        | "esi"
        | "safety"
        | "other",
      filePath: body.filePath,
      documentNumber: body.documentNumber,
      validFrom: body.validFrom,
      validTo: body.validTo,
      verificationStatus: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    contractor.documents.push(newDocument);

    return HttpResponse.json({
      success: true,
      data: newDocument,
    });
  }),
];
