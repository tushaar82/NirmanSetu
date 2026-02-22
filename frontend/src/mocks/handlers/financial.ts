import { http, HttpResponse } from "msw";
import type { FinancialEntry, Invoice, TDSEntry } from "@/types";

const mockFinancialEntries: FinancialEntry[] = [
  {
    id: "fin_001",
    projectId: "proj_001",
    companyId: "comp_001",
    entryType: "credit",
    category: "Sales",
    amount: 1500000,
    gstRate: 5,
    hsnCode: "9954",
    description: "Booking advance from customer",
    date: "2024-02-01",
    referenceNumber: "REC-2024-001",
    createdBy: "user_001",
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "fin_002",
    projectId: "proj_001",
    companyId: "comp_001",
    entryType: "debit",
    category: "Construction Material",
    amount: 500000,
    gstRate: 28,
    hsnCode: "7308",
    tdsSection: "194C",
    tdsRate: 1,
    tdsAmount: 5000,
    description: "Steel purchase from supplier",
    date: "2024-02-05",
    referenceNumber: "INV-2024-045",
    createdBy: "user_001",
    createdAt: "2024-02-05T00:00:00Z",
  },
  {
    id: "fin_003",
    projectId: "proj_001",
    companyId: "comp_001",
    entryType: "debit",
    category: "Contractor Payment",
    amount: 800000,
    gstRate: 18,
    tdsSection: "194C",
    tdsRate: 1,
    tdsAmount: 8000,
    description: "Monthly payment to contractor",
    date: "2024-02-10",
    referenceNumber: "INV-2024-056",
    createdBy: "user_001",
    createdAt: "2024-02-10T00:00:00Z",
  },
  {
    id: "fin_004",
    projectId: "proj_002",
    companyId: "comp_001",
    entryType: "credit",
    category: "Sales",
    amount: 2000000,
    gstRate: 5,
    description: "Flat booking - Tower A",
    date: "2024-02-15",
    referenceNumber: "REC-2024-012",
    createdBy: "user_001",
    createdAt: "2024-02-15T00:00:00Z",
  },
  {
    id: "fin_005",
    projectId: "proj_002",
    companyId: "comp_001",
    entryType: "debit",
    category: "Construction Material",
    amount: 750000,
    gstRate: 28,
    hsnCode: "2523",
    description: "Cement purchase",
    date: "2024-02-20",
    referenceNumber: "INV-2024-078",
    createdBy: "user_001",
    createdAt: "2024-02-20T00:00:00Z",
  },
];

const mockInvoices: Invoice[] = [
  {
    id: "inv_001",
    projectId: "proj_001",
    companyId: "comp_001",
    invoiceNumber: "INV-2024-001",
    partyName: "ABC Construction Materials",
    partyGstin: "27AABCU9603R1ZX",
    supplyType: "intra_state",
    lineItems: [
      {
        id: "li_001",
        description: "Steel TMT Bars - 8mm",
        hsnCode: "7308",
        quantity: 100,
        unit: "Quintal",
        rate: 5000,
        amount: 500000,
        gstRate: 28,
      },
    ],
    subtotal: 500000,
    cgst: 70000,
    sgst: 70000,
    igst: 0,
    total: 640000,
    isRcm: false,
    status: "paid",
    dueDate: "2024-03-05",
    createdAt: "2024-02-05T00:00:00Z",
  },
  {
    id: "inv_002",
    projectId: "proj_001",
    companyId: "comp_001",
    invoiceNumber: "INV-2024-002",
    partyName: "XYZ Contractors Pvt Ltd",
    partyGstin: "27AADFX1234R1ZV",
    supplyType: "intra_state",
    lineItems: [
      {
        id: "li_002",
        description: "Construction Services - February",
        hsnCode: "9954",
        quantity: 1,
        unit: "Job",
        rate: 800000,
        amount: 800000,
        gstRate: 18,
      },
    ],
    subtotal: 800000,
    cgst: 72000,
    sgst: 72000,
    igst: 0,
    total: 944000,
    isRcm: false,
    status: "sent",
    dueDate: "2024-03-10",
    createdAt: "2024-02-10T00:00:00Z",
  },
  {
    id: "inv_003",
    projectId: "proj_002",
    companyId: "comp_001",
    invoiceNumber: "INV-2024-003",
    partyName: "DEF Cement Suppliers",
    partyGstin: "29AADCD1234R1ZV",
    supplyType: "inter_state",
    lineItems: [
      {
        id: "li_003",
        description: "OPC 53 Grade Cement",
        hsnCode: "2523",
        quantity: 500,
        unit: "Bags",
        rate: 350,
        amount: 175000,
        gstRate: 28,
      },
      {
        id: "li_004",
        description: "PPC Cement",
        hsnCode: "2523",
        quantity: 500,
        unit: "Bags",
        rate: 340,
        amount: 170000,
        gstRate: 28,
      },
    ],
    subtotal: 345000,
    cgst: 0,
    sgst: 0,
    igst: 96600,
    total: 441600,
    isRcm: false,
    status: "draft",
    dueDate: "2024-03-20",
    createdAt: "2024-02-20T00:00:00Z",
  },
];

const mockTDSEntries: TDSEntry[] = [
  {
    id: "tds_001",
    projectId: "proj_001",
    companyId: "comp_001",
    section: "194C",
    payeeName: "ABC Construction Materials",
    payeePan: "AABCU9603R",
    payeeType: "company",
    amount: 500000,
    tdsRate: 1,
    tdsAmount: 5000,
    date: "2024-02-05",
    quarter: 4,
    fy: "2023-24",
    createdAt: "2024-02-05T00:00:00Z",
  },
  {
    id: "tds_002",
    projectId: "proj_001",
    companyId: "comp_001",
    section: "194C",
    payeeName: "XYZ Contractors Pvt Ltd",
    payeePan: "AADFX1234R",
    payeeType: "company",
    amount: 800000,
    tdsRate: 1,
    tdsAmount: 8000,
    date: "2024-02-10",
    quarter: 4,
    fy: "2023-24",
    createdAt: "2024-02-10T00:00:00Z",
  },
  {
    id: "tds_003",
    projectId: "proj_001",
    companyId: "comp_001",
    section: "194J",
    payeeName: "Consultant Services",
    payeePan: "AAJCP1234R",
    payeeType: "individual",
    amount: 50000,
    tdsRate: 10,
    tdsAmount: 5000,
    date: "2024-02-15",
    quarter: 4,
    fy: "2023-24",
    createdAt: "2024-02-15T00:00:00Z",
  },
];

export const financialHandlers = [
  // Get financial ledger entries
  http.get("/api/v1/financial/ledger", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const category = url.searchParams.get("category");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    let filteredEntries = [...mockFinancialEntries];

    if (projectId) {
      filteredEntries = filteredEntries.filter((e) => e.projectId === projectId);
    }
    if (category) {
      filteredEntries = filteredEntries.filter((e) => e.category === category);
    }
    if (startDate) {
      filteredEntries = filteredEntries.filter((e) => e.date >= startDate);
    }
    if (endDate) {
      filteredEntries = filteredEntries.filter((e) => e.date <= endDate);
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedEntries = filteredEntries.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedEntries,
        total: filteredEntries.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredEntries.length / perPage),
      },
    });
  }),

  // Create ledger entry
  http.post("/api/v1/financial/ledger", async ({ request }) => {
    const body = (await request.json()) as Partial<FinancialEntry>;

    const newEntry: FinancialEntry = {
      id: `fin_${Date.now()}`,
      companyId: "comp_001",
      createdBy: "user_001",
      createdAt: new Date().toISOString(),
      ...body,
    } as FinancialEntry;

    mockFinancialEntries.push(newEntry);

    return HttpResponse.json({
      success: true,
      data: newEntry,
    });
  }),

  // Get invoices
  http.get("/api/v1/financial/invoices", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const status = url.searchParams.get("status");

    let filteredInvoices = [...mockInvoices];

    if (projectId) {
      filteredInvoices = filteredInvoices.filter((i) => i.projectId === projectId);
    }
    if (status) {
      filteredInvoices = filteredInvoices.filter((i) => i.status === status);
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedInvoices = filteredInvoices.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedInvoices,
        total: filteredInvoices.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredInvoices.length / perPage),
      },
    });
  }),

  // Get invoice by ID
  http.get("/api/v1/financial/invoices/:id", ({ params }) => {
    const invoice = mockInvoices.find((i) => i.id === params.id);

    if (!invoice) {
      return HttpResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: invoice,
    });
  }),

  // Create invoice
  http.post("/api/v1/financial/invoices", async ({ request }) => {
    const body = (await request.json()) as Partial<Invoice>;

    const newInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      companyId: "comp_001",
      status: "draft",
      createdAt: new Date().toISOString(),
      ...body,
    } as Invoice;

    mockInvoices.push(newInvoice);

    return HttpResponse.json({
      success: true,
      data: newInvoice,
    });
  }),

  // Get TDS entries
  http.get("/api/v1/financial/tds", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const quarter = url.searchParams.get("quarter");
    const fy = url.searchParams.get("fy");

    let filteredTDS = [...mockTDSEntries];

    if (projectId) {
      filteredTDS = filteredTDS.filter((t) => t.projectId === projectId);
    }
    if (quarter) {
      filteredTDS = filteredTDS.filter((t) => t.quarter === parseInt(quarter));
    }
    if (fy) {
      filteredTDS = filteredTDS.filter((t) => t.fy === fy);
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedTDS = filteredTDS.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedTDS,
        total: filteredTDS.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredTDS.length / perPage),
      },
    });
  }),

  // Create TDS entry
  http.post("/api/v1/financial/tds", async ({ request }) => {
    const body = (await request.json()) as Partial<TDSEntry>;

    const newTDS: TDSEntry = {
      id: `tds_${Date.now()}`,
      companyId: "comp_001",
      createdAt: new Date().toISOString(),
      ...body,
    } as TDSEntry;

    mockTDSEntries.push(newTDS);

    return HttpResponse.json({
      success: true,
      data: newTDS,
    });
  }),

  // Get GSTR-3B Summary
  http.get("/api/v1/financial/gstr3b-summary", () => {

    // Calculate summary from mock data
    const outwardSupplies = mockInvoices
      .filter((i) => i.status !== "cancelled")
      .reduce((sum, i) => sum + i.subtotal, 0);

    const igst = mockInvoices.reduce((sum, i) => sum + i.igst, 0);
    const cgst = mockInvoices.reduce((sum, i) => sum + i.cgst, 0);
    const sgst = mockInvoices.reduce((sum, i) => sum + i.sgst, 0);

    return HttpResponse.json({
      success: true,
      data: {
        outwardSupplies: {
          taxableValue: outwardSupplies,
          igst,
          cgst,
          sgst,
        },
        inwardSupplies: {
          taxableValue: 450000,
          igst: 63000,
          cgst: 0,
          sgst: 0,
        },
        itcClaimed: {
          igst: 63000,
          cgst: 0,
          sgst: 0,
        },
        taxPayable: {
          igst: Math.max(0, igst - 63000),
          cgst,
          sgst,
        },
      },
    });
  }),

  // Get Tax Exposure
  http.get("/api/v1/financial/tax-exposure/:projectId", ({ params }) => {
    const projectExpenses = mockFinancialEntries
      .filter((e) => e.projectId === params.projectId && e.entryType === "debit")
      .reduce((sum, e) => sum + e.amount, 0);

    return HttpResponse.json({
      success: true,
      data: {
        totalProjectCost: 50000000,
        gstEmbedded: {
          rate: 12,
          amount: 6000000,
        },
        inputTaxCredit: {
          eligible: projectExpenses * 0.18,
          claimed: projectExpenses * 0.15,
        },
        outputTaxLiability: 7500000,
      },
    });
  }),
];
