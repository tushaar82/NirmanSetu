import { http, HttpResponse } from 'msw';
import type { DPR, DPRCreateInput } from '@/types';

// Mock DPRs
const mockDPRs: DPR[] = [
  {
    id: 'dpr-001',
    projectId: 'proj_001',
    companyId: 'comp_001',
    reportDate: '2026-02-20',
    weatherCondition: 'sunny',
    weatherRemarks: 'Clear sky, good working conditions',
    contractorManpower: [
      {
        contractorId: 'cont_001',
        contractorName: 'ABC Construction Ltd',
        skilled: 15,
        unskilled: 25,
        supervisor: 3,
      },
      {
        contractorId: 'cont_002',
        contractorName: 'XYZ Builders',
        skilled: 8,
        unskilled: 12,
        supervisor: 2,
      },
    ],
    workItems: [
      {
        id: 'work-001',
        description: 'PCC work for Tower A foundation',
        quantity: 45,
        unit: 'cum',
        progress: 100,
        location: 'Grid A1-A5',
      },
      {
        id: 'work-002',
        description: 'Reinforcement binding for columns',
        quantity: 1200,
        unit: 'kg',
        progress: 80,
        location: 'Tower B Level 1',
      },
    ],
    materialReceipts: [
      {
        id: 'mat-001',
        materialName: 'OPC Cement',
        quantity: 200,
        unit: 'bags',
        supplierName: 'UltraTech Cement',
        challanNumber: 'UT-2026-1234',
      },
    ],
    equipmentUsage: [
      {
        id: 'eq-001',
        equipmentName: 'Concrete Mixer',
        equipmentType: 'Mixer',
        hoursUsed: 8,
        operatorName: 'Ramesh Kumar',
      },
    ],
    photos: [
      {
        id: 'photo-001',
        url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop',
        caption: 'PCC work in progress',
        location: 'Tower A Foundation',
        uploadedAt: '2026-02-20T10:30:00Z',
      },
      {
        id: 'photo-002',
        url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=300&fit=crop',
        caption: 'Reinforcement work',
        location: 'Tower B Level 1',
        uploadedAt: '2026-02-20T14:00:00Z',
      },
    ],
    delays: [],
    notes: 'Work progressing as per schedule. No safety incidents reported.',
    status: 'approved',
    submittedBy: 'user-003',
    submittedAt: '2026-02-20T18:00:00Z',
    approvedBy: 'user-002',
    approvedAt: '2026-02-20T19:30:00Z',
    createdAt: '2026-02-20T18:00:00Z',
    updatedAt: '2026-02-20T19:30:00Z',
  },
  {
    id: 'dpr-002',
    projectId: 'proj_001',
    companyId: 'comp_001',
    reportDate: '2026-02-19',
    weatherCondition: 'cloudy',
    weatherRemarks: 'Overcast conditions in afternoon',
    contractorManpower: [
      {
        contractorId: 'cont_001',
        contractorName: 'ABC Construction Ltd',
        skilled: 14,
        unskilled: 24,
        supervisor: 3,
      },
    ],
    workItems: [
      {
        id: 'work-003',
        description: 'Excavation for Tower C',
        quantity: 120,
        unit: 'cum',
        progress: 60,
        location: 'Tower C Area',
      },
    ],
    materialReceipts: [],
    equipmentUsage: [
      {
        id: 'eq-002',
        equipmentName: 'Excavator',
        equipmentType: 'Earth Moving',
        hoursUsed: 6,
        operatorName: 'Suresh Patel',
      },
    ],
    photos: [
      {
        id: 'photo-003',
        url: 'https://images.unsplash.com/photo-1590644365607-1c5a89f3de46?w=400&h=300&fit=crop',
        caption: 'Excavation progress',
        location: 'Tower C',
        uploadedAt: '2026-02-19T16:00:00Z',
      },
    ],
    delays: [
      {
        id: 'delay-001',
        type: 'weather',
        description: 'Light rain in afternoon stopped work for 2 hours',
        impact: 'minor',
      },
    ],
    notes: 'Minor delay due to weather. Work will be compensated tomorrow.',
    status: 'approved',
    submittedBy: 'user-003',
    submittedAt: '2026-02-19T18:00:00Z',
    approvedBy: 'user-002',
    approvedAt: '2026-02-19T19:00:00Z',
    createdAt: '2026-02-19T18:00:00Z',
    updatedAt: '2026-02-19T19:00:00Z',
  },
];

// Helper to generate unique IDs
const generateId = () => `dpr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const dprHandlers = [
  // Get DPRs by project
  http.get('/api/dpr/project/:projectId', async ({ params }) => {
    const { projectId } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const dprs = mockDPRs.filter((d: DPR) => d.projectId === projectId);
    return HttpResponse.json({
      success: true,
      data: dprs.sort((a: DPR, b: DPR) => 
        new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime()
      ),
    });
  }),

  // Get DPRs by project and month
  http.get('/api/dpr/project/:projectId/month/:monthYear', async ({ params }) => {
    const { projectId, monthYear } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const dprs = mockDPRs.filter((d: DPR) => {
      if (d.projectId !== projectId) return false;
      const dprMonth = d.reportDate.substring(0, 7); // yyyy-MM
      return dprMonth === monthYear;
    });
    
    return HttpResponse.json({
      success: true,
      data: dprs.sort((a: DPR, b: DPR) => 
        new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime()
      ),
    });
  }),

  // Get DPR by ID
  http.get('/api/dpr/:id', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    const dpr = mockDPRs.find((d: DPR) => d.id === id);
    if (!dpr) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json({
      success: true,
      data: dpr,
    });
  }),

  // Create DPR
  http.post('/api/dpr', async ({ request }) => {
    const data = await request.json() as DPRCreateInput;
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const newDPR: DPR = {
      id: generateId(),
      projectId: data.projectId,
      companyId: 'comp_001',
      reportDate: data.reportDate,
      weatherCondition: data.weatherCondition,
      weatherRemarks: data.weatherRemarks || '',
      contractorManpower: data.contractorManpower.map(m => ({
        ...m,
        contractorName: m.contractorId === 'cont_001' ? 'ABC Construction Ltd' : 
                       m.contractorId === 'cont_002' ? 'XYZ Builders' : 'Unknown',
      })),
      workItems: data.workItems.map((w, idx) => ({
        ...w,
        id: `work-${Date.now()}-${idx}`,
      })),
      materialReceipts: data.materialReceipts.map((m, idx) => ({
        ...m,
        id: `mat-${Date.now()}-${idx}`,
      })),
      equipmentUsage: data.equipmentUsage.map((e, idx) => ({
        ...e,
        id: `eq-${Date.now()}-${idx}`,
      })),
      photos: data.photos,
      delays: data.delays.map((d, idx) => ({
        ...d,
        id: `delay-${Date.now()}-${idx}`,
      })),
      notes: data.notes || '',
      status: 'submitted',
      submittedBy: data.submittedBy,
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockDPRs.push(newDPR);
    
    return HttpResponse.json({
      success: true,
      data: newDPR,
      message: 'DPR created successfully',
    });
  }),

  // Update DPR
  http.put('/api/dpr/:id', async ({ params, request }) => {
    const { id } = params;
    const data = await request.json() as Partial<DPR>;
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const index = mockDPRs.findIndex((d: DPR) => d.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    mockDPRs[index] = {
      ...mockDPRs[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    return HttpResponse.json({
      success: true,
      data: mockDPRs[index],
    });
  }),

  // Submit DPR
  http.patch('/api/dpr/:id/submit', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockDPRs.findIndex((d: DPR) => d.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    mockDPRs[index].status = 'submitted';
    mockDPRs[index].submittedAt = new Date().toISOString();
    mockDPRs[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockDPRs[index],
    });
  }),

  // Approve DPR
  http.patch('/api/dpr/:id/approve', async ({ params, request }) => {
    const { id } = params;
    const { approverId } = await request.json() as { approverId: string };
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockDPRs.findIndex((d: DPR) => d.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    mockDPRs[index].status = 'approved';
    mockDPRs[index].approvedBy = approverId;
    mockDPRs[index].approvedAt = new Date().toISOString();
    mockDPRs[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockDPRs[index],
    });
  }),

  // Reject DPR
  http.patch('/api/dpr/:id/reject', async ({ params, request }) => {
    const { id } = params;
    const { reason } = await request.json() as { reason: string };
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockDPRs.findIndex((d: DPR) => d.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    mockDPRs[index].status = 'rejected';
    mockDPRs[index].rejectionReason = reason;
    mockDPRs[index].updatedAt = new Date().toISOString();
    
    return HttpResponse.json({
      success: true,
      data: mockDPRs[index],
    });
  }),

  // Delete DPR
  http.delete('/api/dpr/:id', async ({ params }) => {
    const { id } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const index = mockDPRs.findIndex((d: DPR) => d.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'DPR not found' },
        { status: 404 }
      );
    }
    
    mockDPRs.splice(index, 1);
    
    return HttpResponse.json({
      success: true,
      message: 'DPR deleted successfully',
    });
  }),

  // Get DPR Statistics
  http.get('/api/dpr/project/:projectId/statistics', async ({ params }) => {
    const { projectId } = params;
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const dprs = mockDPRs.filter((d: DPR) => d.projectId === projectId);
    
    const stats = {
      totalReports: dprs.length,
      approvedReports: dprs.filter((d: DPR) => d.status === 'approved').length,
      pendingReports: dprs.filter((d: DPR) => d.status === 'submitted').length,
      totalPhotos: dprs.reduce((sum: number, d: DPR) => sum + d.photos.length, 0),
      averageWorkItems: dprs.length > 0 
        ? dprs.reduce((sum: number, d: DPR) => sum + d.workItems.length, 0) / dprs.length 
        : 0,
      totalManpower: dprs.reduce((sum: number, d: DPR) => 
        sum + d.contractorManpower.reduce((cs: number, m) => 
          cs + m.skilled + m.unskilled + m.supervisor, 0
        ), 0
      ),
    };
    
    return HttpResponse.json({
      success: true,
      data: stats,
    });
  }),
];
