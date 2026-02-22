import { http, HttpResponse } from "msw";
import type { Worker, WageCalculation } from "@/types";

const mockWorkers: Worker[] = [
  {
    id: "worker_001",
    contractorId: "cont_001",
    projectId: "proj_001",
    companyId: "comp_001",
    name: "Ram Kumar",
    fatherName: "Shyam Kumar",
    dateOfBirth: "1985-03-15",
    gender: "male",
    category: "skilled",
    designation: "Mason",
    aadhaarMask: "XXXX-XXXX-1234",
    bankAccount: {
      accountNumber: "123456789012",
      ifscCode: "HDFC0001234",
      bankName: "HDFC Bank",
      branchName: "Mumbai Main",
      accountHolderName: "Ram Kumar",
    },
    dateOfJoining: "2024-01-10",
    status: "active",
    bocwRegistration: "BOCW-MH-12345",
    uanNumber: "101234567890",
    esiNumber: "ESI1234567890",
    createdAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "worker_002",
    contractorId: "cont_001",
    projectId: "proj_001",
    companyId: "comp_001",
    name: "Sita Devi",
    fatherName: "Mohan Lal",
    dateOfBirth: "1990-07-20",
    gender: "female",
    category: "semi_skilled",
    designation: "Helper",
    aadhaarMask: "XXXX-XXXX-5678",
    bankAccount: {
      accountNumber: "987654321098",
      ifscCode: "SBI0005678",
      bankName: "State Bank of India",
      branchName: "Pune Branch",
      accountHolderName: "Sita Devi",
    },
    dateOfJoining: "2024-02-01",
    status: "active",
    bocwRegistration: "BOCW-MH-67890",
    uanNumber: "109876543210",
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "worker_003",
    contractorId: "cont_002",
    projectId: "proj_002",
    companyId: "comp_001",
    name: "Mohan Singh",
    dateOfBirth: "1982-11-10",
    gender: "male",
    category: "unskilled",
    designation: "Laborer",
    aadhaarMask: "XXXX-XXXX-9012",
    dateOfJoining: "2024-01-15",
    status: "active",
    createdAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "worker_004",
    contractorId: "cont_002",
    projectId: "proj_002",
    companyId: "comp_001",
    name: "Priya Sharma",
    fatherName: "Rajesh Sharma",
    dateOfBirth: "1988-05-25",
    gender: "female",
    category: "supervisory",
    designation: "Supervisor",
    aadhaarMask: "XXXX-XXXX-3456",
    bankAccount: {
      accountNumber: "456789012345",
      ifscCode: "ICIC0009876",
      bankName: "ICICI Bank",
      branchName: "Andheri",
      accountHolderName: "Priya Sharma",
    },
    dateOfJoining: "2023-12-01",
    status: "active",
    uanNumber: "105678901234",
    esiNumber: "ESI9876543210",
    createdAt: "2023-12-01T00:00:00Z",
  },
  {
    id: "worker_005",
    contractorId: "cont_001",
    projectId: "proj_001",
    companyId: "comp_001",
    name: "Arun Patel",
    fatherName: "Mahesh Patel",
    dateOfBirth: "1992-09-12",
    gender: "male",
    category: "skilled",
    designation: "Carpenter",
    aadhaarMask: "XXXX-XXXX-7890",
    bankAccount: {
      accountNumber: "789012345678",
      ifscCode: "AXIS0001234",
      bankName: "Axis Bank",
      branchName: "Borivali",
      accountHolderName: "Arun Patel",
    },
    dateOfJoining: "2024-01-20",
    status: "active",
    bocwRegistration: "BOCW-MH-11111",
    uanNumber: "107890123456",
    createdAt: "2024-01-20T00:00:00Z",
  },
];

const mockWageCalculations: WageCalculation[] = [
  {
    id: "wage_001",
    workerId: "worker_001",
    monthYear: "2024-02",
    daysWorked: 26,
    basicWage: 18000,
    da: 2000,
    hra: 3000,
    otherAllowances: 1000,
    overtimeAmount: 2000,
    totalEarnings: 26000,
    pfDeduction: 2400,
    esiDeduction: 0,
    professionalTax: 200,
    advanceDeduction: 0,
    otherDeductions: 0,
    totalDeductions: 2600,
    netPayable: 23400,
    paymentStatus: "paid",
    paidDate: "2024-03-01",
    paymentMode: "bank_transfer",
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "wage_002",
    workerId: "worker_002",
    monthYear: "2024-02",
    daysWorked: 24,
    basicWage: 12000,
    da: 1500,
    hra: 2000,
    otherAllowances: 500,
    overtimeAmount: 1000,
    totalEarnings: 17000,
    pfDeduction: 1800,
    esiDeduction: 76.5,
    professionalTax: 200,
    advanceDeduction: 500,
    otherDeductions: 0,
    totalDeductions: 2576.5,
    netPayable: 14423.5,
    paymentStatus: "paid",
    paidDate: "2024-03-01",
    paymentMode: "bank_transfer",
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "wage_003",
    workerId: "worker_003",
    monthYear: "2024-02",
    daysWorked: 25,
    basicWage: 10000,
    da: 1200,
    hra: 0,
    otherAllowances: 300,
    overtimeAmount: 0,
    totalEarnings: 11500,
    pfDeduction: 0,
    esiDeduction: 0,
    professionalTax: 0,
    advanceDeduction: 0,
    otherDeductions: 0,
    totalDeductions: 0,
    netPayable: 11500,
    paymentStatus: "pending",
    createdAt: "2024-02-28T00:00:00Z",
  },
];

export const workerHandlers = [
  // Get all workers
  http.get("/api/v1/workers", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectId = url.searchParams.get("projectId");
    const contractorId = url.searchParams.get("contractorId");
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search");

    let filteredWorkers = [...mockWorkers];

    if (projectId) {
      filteredWorkers = filteredWorkers.filter((w) => w.projectId === projectId);
    }
    if (contractorId) {
      filteredWorkers = filteredWorkers.filter((w) => w.contractorId === contractorId);
    }
    if (status) {
      filteredWorkers = filteredWorkers.filter((w) => w.status === status);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filteredWorkers = filteredWorkers.filter(
        (w) =>
          w.name.toLowerCase().includes(searchLower) ||
          w.designation.toLowerCase().includes(searchLower)
      );
    }

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedWorkers = filteredWorkers.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedWorkers,
        total: filteredWorkers.length,
        page,
        perPage,
        totalPages: Math.ceil(filteredWorkers.length / perPage),
      },
    });
  }),

  // Get workers for a project
  http.get("/api/v1/projects/:projectId/workers", ({ params, request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "10");
    const projectWorkers = mockWorkers.filter((w) => w.projectId === params.projectId);

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedWorkers = projectWorkers.slice(start, end);

    return HttpResponse.json({
      success: true,
      data: {
        data: paginatedWorkers,
        total: projectWorkers.length,
        page,
        perPage,
        totalPages: Math.ceil(projectWorkers.length / perPage),
      },
    });
  }),

  // Get worker by ID
  http.get("/api/v1/workers/:id", ({ params }) => {
    const worker = mockWorkers.find((w) => w.id === params.id);

    if (!worker) {
      return HttpResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: worker,
    });
  }),

  // Create worker
  http.post("/api/v1/workers", async ({ request }) => {
    const body = (await request.json()) as Partial<Worker>;

    const newWorker: Worker = {
      id: `worker_${Date.now()}`,
      companyId: "comp_001",
      status: "active",
      createdAt: new Date().toISOString(),
      ...body,
    } as Worker;

    mockWorkers.push(newWorker);

    return HttpResponse.json({
      success: true,
      data: newWorker,
    });
  }),

  // Update worker
  http.patch("/api/v1/workers/:id", async ({ params, request }) => {
    const workerIndex = mockWorkers.findIndex((w) => w.id === params.id);

    if (workerIndex === -1) {
      return HttpResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Worker>;
    mockWorkers[workerIndex] = { ...mockWorkers[workerIndex], ...body };

    return HttpResponse.json({
      success: true,
      data: mockWorkers[workerIndex],
    });
  }),

  // Delete worker
  http.delete("/api/v1/workers/:id", ({ params }) => {
    const workerIndex = mockWorkers.findIndex((w) => w.id === params.id);

    if (workerIndex === -1) {
      return HttpResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    mockWorkers.splice(workerIndex, 1);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),

  // Get wage calculations
  http.get("/api/v1/workers/:workerId/wages", ({ params, request }) => {
    const url = new URL(request.url);
    const monthYear = url.searchParams.get("monthYear");

    let wages = mockWageCalculations.filter((w) => w.workerId === params.workerId);

    if (monthYear) {
      wages = wages.filter((w) => w.monthYear === monthYear);
    }

    return HttpResponse.json({
      success: true,
      data: wages,
    });
  }),

  // Create wage calculation
  http.post("/api/v1/wages", async ({ request }) => {
    const body = (await request.json()) as Partial<WageCalculation>;

    const newWage: WageCalculation = {
      id: `wage_${Date.now()}`,
      paymentStatus: "pending",
      createdAt: new Date().toISOString(),
      ...body,
    } as WageCalculation;

    mockWageCalculations.push(newWage);

    return HttpResponse.json({
      success: true,
      data: newWage,
    });
  }),
];
