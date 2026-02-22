import { http, HttpResponse } from "msw";
import type { AttendanceRecord, AttendanceGridData } from "@/types";

// Generate attendance records for mock data
const generateMockAttendance = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const workers = ["worker_001", "worker_002", "worker_003", "worker_004", "worker_005"];
  const statuses = ["P", "P", "P", "A", "H", "O"] as const;

  workers.forEach((workerId) => {
    for (let day = 1; day <= 28; day++) {
      const date = `2024-02-${day.toString().padStart(2, "0")}`;
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      records.push({
        id: `att_${workerId}_${date}`,
        workerId,
        date,
        status,
        hoursWorked: status === "H" ? 4 : status === "O" ? 10 : 8,
        overtimeHours: status === "O" ? 2 : 0,
        markedBy: "user_001",
        createdAt: `${date}T09:00:00Z`,
      });
    }
  });

  return records;
};

const mockAttendanceRecords = generateMockAttendance();

// Generate attendance grid data
const generateAttendanceGrid = (): AttendanceGridData[] => {
  const workers = [
    { id: "worker_001", name: "Ram Kumar" },
    { id: "worker_002", name: "Sita Devi" },
    { id: "worker_003", name: "Mohan Singh" },
    { id: "worker_004", name: "Priya Sharma" },
    { id: "worker_005", name: "Arun Patel" },
  ];
  const statuses = ["P", "P", "P", "A", "H", "O"] as const;

  return workers.map((worker) => {
    const days: Record<string, "P" | "A" | "H" | "O" | "L" | "W"> = {};
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalHalfDay = 0;
    let totalOvertime = 0;

    for (let day = 1; day <= 28; day++) {
      const dateKey = day.toString();
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      days[dateKey] = status;

      if (status === "P") totalPresent++;
      else if (status === "A") totalAbsent++;
      else if (status === "H") totalHalfDay++;
      else if (status === "O") {
        totalPresent++;
        totalOvertime++;
      }
    }

    return {
      workerId: worker.id,
      workerName: worker.name,
      days,
      totalPresent,
      totalAbsent,
      totalHalfDay,
      totalOvertime,
      totalDays: 28,
    };
  });
};

export const attendanceHandlers = [
  // Get attendance grid for a project
  http.get("/api/v1/attendance/projects/:projectId", ({ request }) => {
    const url = new URL(request.url);
    const month = url.searchParams.get("month");

    if (!month) {
      return HttpResponse.json(
        { success: false, error: "Month parameter is required" },
        { status: 400 }
      );
    }

    const gridData = generateAttendanceGrid();

    return HttpResponse.json({
      success: true,
      data: gridData,
    });
  }),

  // Get attendance records for a worker
  http.get("/api/v1/attendance/workers/:workerId", ({ params, request }) => {
    const url = new URL(request.url);
    const month = url.searchParams.get("month");

    if (!month) {
      return HttpResponse.json(
        { success: false, error: "Month parameter is required" },
        { status: 400 }
      );
    }

    const workerAttendance = mockAttendanceRecords.filter(
      (record) => record.workerId === params.workerId && record.date.startsWith(month)
    );

    return HttpResponse.json({
      success: true,
      data: workerAttendance,
    });
  }),

  // Save bulk attendance updates
  http.put("/api/v1/attendance/bulk", async ({ request }) => {
    const body = (await request.json()) as { records: Array<Partial<AttendanceRecord>> };

    if (!body.records || !Array.isArray(body.records)) {
      return HttpResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Update mock records
    body.records.forEach((record) => {
      if (record.workerId && record.date) {
        const existingIndex = mockAttendanceRecords.findIndex(
          (r) => r.workerId === record.workerId && r.date === record.date
        );
        if (existingIndex !== -1) {
          mockAttendanceRecords[existingIndex] = {
            ...mockAttendanceRecords[existingIndex],
            ...record,
          } as AttendanceRecord;
        } else {
          mockAttendanceRecords.push({
            id: `att_${Date.now()}`,
            markedBy: "user_001",
            createdAt: new Date().toISOString(),
            hoursWorked: 8,
            overtimeHours: 0,
            ...record,
          } as AttendanceRecord);
        }
      }
    });

    return HttpResponse.json({
      success: true,
      data: null,
      message: "Attendance records updated successfully",
    });
  }),

  // Update single attendance record
  http.post("/api/v1/attendance/workers/:workerId", async ({ params, request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get("date") || new Date().toISOString().split("T")[0];
    const body = (await request.json()) as Partial<AttendanceRecord>;

    const existingIndex = mockAttendanceRecords.findIndex(
      (r) => r.workerId === params.workerId && r.date === date
    );

    if (existingIndex !== -1) {
      mockAttendanceRecords[existingIndex] = {
        ...mockAttendanceRecords[existingIndex],
        ...body,
      } as AttendanceRecord;

      return HttpResponse.json({
        success: true,
        data: mockAttendanceRecords[existingIndex],
      });
    }

    const newRecord: AttendanceRecord = {
      id: `att_${Date.now()}`,
      workerId: params.workerId as string,
      date,
      status: body.status || "P",
      hoursWorked: body.hoursWorked || 8,
      overtimeHours: body.overtimeHours || 0,
      siteId: body.siteId,
      markedBy: "user_001",
      createdAt: new Date().toISOString(),
    };

    mockAttendanceRecords.push(newRecord);

    return HttpResponse.json({
      success: true,
      data: newRecord,
    });
  }),

  // Get attendance summary
  http.get("/api/v1/attendance/summary", () => {

    const totalWorkers = 5;
    const totalPresent = mockAttendanceRecords.filter((r) => r.status === "P").length;
    const totalAbsent = mockAttendanceRecords.filter((r) => r.status === "A").length;
    const totalHalfDay = mockAttendanceRecords.filter((r) => r.status === "H").length;
    const totalOvertime = mockAttendanceRecords.filter((r) => r.status === "O").length;

    return HttpResponse.json({
      success: true,
      data: {
        totalWorkers,
        avgAttendance: Math.round((totalPresent / (totalWorkers * 28)) * 100),
        totalPresent,
        totalAbsent,
        totalHalfDay,
        totalOvertime,
      },
    });
  }),
];
