import { http, HttpResponse } from 'msw';
import type { 
  ComplianceEvent, 
  ComplianceEventCreateInput, 
  ComplianceCalendarView, 
  ComplianceStats,
  ComplianceReminder
} from '@/types/compliance';
import { COMPLIANCE_TEMPLATES } from '@/types/compliance';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';

// Generate mock compliance events
const generateMockEvents = (): ComplianceEvent[] => {
  const events: ComplianceEvent[] = [];
  const today = new Date();
  
  // RERA QPR filings
  for (let i = 0; i < 4; i++) {
    const dueDate = addDays(today, i * 90 - 30);
    events.push({
      id: `comp-rera-qpr-${i}`,
      companyId: 'comp_001',
      projectId: 'proj_001',
      type: 'rera_qpr',
      title: 'RERA Quarterly Progress Report',
      description: 'Q' + (i + 1) + ' 2026 progress report filing with MahaRERA',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: dueDate < today ? 'overdue' : 'pending',
      priority: 'critical',
      assignedTo: 'user_compliance_001',
      assignedToName: 'Priya Sharma',
      reminderDays: [30, 15, 7, 3, 1],
      notes: 'Include all construction progress photos and financial statements',
      createdAt: format(addDays(dueDate, -60), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
    });
  }
  
  // GST Returns
  for (let i = 0; i < 6; i++) {
    const dueDate = addDays(today, i * 30 - 15);
    events.push({
      id: `comp-gst-${i}`,
      companyId: 'comp_001',
      type: 'gst_return',
      title: `GST GSTR-3B - ${format(dueDate, 'MMM yyyy')}`,
      description: 'Monthly GST return filing for construction services',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: dueDate < today ? 'completed' : 'pending',
      priority: 'critical',
      assignedTo: 'user_accountant_001',
      assignedToName: 'Rahul Verma',
      reminderDays: [10, 5, 2, 1],
      createdAt: format(addDays(dueDate, -30), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
      completedAt: dueDate < today ? format(dueDate, 'yyyy-MM-dd') : undefined,
      completedBy: dueDate < today ? 'user_accountant_001' : undefined,
    });
  }
  
  // TDS Returns
  for (let i = 0; i < 4; i++) {
    const dueDate = addDays(today, i * 90 - 7);
    events.push({
      id: `comp-tds-${i}`,
      companyId: 'comp_001',
      type: 'tds_return',
      title: `TDS Form 26Q - Q${i + 1} 2026`,
      description: 'Quarterly TDS return for contractor payments (Section 194C)',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: dueDate < today ? 'completed' : 'pending',
      priority: 'high',
      assignedTo: 'user_accountant_001',
      assignedToName: 'Rahul Verma',
      reminderDays: [15, 7, 3, 1],
      createdAt: format(addDays(dueDate, -45), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
      completedAt: dueDate < today ? format(addDays(dueDate, -2), 'yyyy-MM-dd') : undefined,
      completedBy: dueDate < today ? 'user_accountant_001' : undefined,
    });
  }
  
  // PF Returns
  for (let i = 0; i < 6; i++) {
    const dueDate = addDays(today, i * 30 - 5);
    events.push({
      id: `comp-pf-${i}`,
      companyId: 'comp_001',
      type: 'pf_return',
      title: `PF Monthly Return - ${format(dueDate, 'MMM yyyy')}`,
      description: 'EPF monthly contribution filing and payment',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: dueDate < today ? 'completed' : 'pending',
      priority: 'critical',
      assignedTo: 'user_hr_001',
      assignedToName: 'Anita Desai',
      reminderDays: [10, 5, 2],
      createdAt: format(addDays(dueDate, -20), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
      completedAt: dueDate < today ? format(addDays(dueDate, -1), 'yyyy-MM-dd') : undefined,
      completedBy: dueDate < today ? 'user_hr_001' : undefined,
    });
  }
  
  // ESI Returns
  for (let i = 0; i < 6; i++) {
    const dueDate = addDays(today, i * 30 - 5);
    events.push({
      id: `comp-esi-${i}`,
      companyId: 'comp_001',
      type: 'esi_return',
      title: `ESI Monthly Return - ${format(dueDate, 'MMM yyyy')}`,
      description: 'ESI monthly contribution filing and payment',
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: dueDate < today ? 'completed' : 'pending',
      priority: 'critical',
      assignedTo: 'user_hr_001',
      assignedToName: 'Anita Desai',
      reminderDays: [10, 5, 2],
      createdAt: format(addDays(dueDate, -20), 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
      completedAt: dueDate < today ? format(addDays(dueDate, -1), 'yyyy-MM-dd') : undefined,
      completedBy: dueDate < today ? 'user_hr_001' : undefined,
    });
  }
  
  // License renewals
  events.push({
    id: 'comp-license-001',
    companyId: 'comp_001',
    contractorId: 'cont_001',
    type: 'license_renewal',
    title: 'Contractor License Renewal - ABC Construction',
    description: 'Annual contractor license renewal for ABC Construction Ltd',
    dueDate: format(addDays(today, 45), 'yyyy-MM-dd'),
    status: 'pending',
    priority: 'high',
    assignedTo: 'user_compliance_001',
    assignedToName: 'Priya Sharma',
    reminderDays: [60, 30, 15, 7, 1],
    notes: 'License expires in 45 days. Initiate renewal process.',
    createdAt: format(addDays(today, -30), 'yyyy-MM-dd'),
    updatedAt: format(today, 'yyyy-MM-dd'),
  });
  
  // Insurance renewals
  events.push({
    id: 'comp-insurance-001',
    companyId: 'comp_001',
    projectId: 'proj_001',
    type: 'insurance_renewal',
    title: 'Project Insurance Renewal - Green Valley Apartments',
    description: 'Comprehensive project insurance policy renewal',
    dueDate: format(addDays(today, 30), 'yyyy-MM-dd'),
    status: 'in_progress',
    priority: 'high',
    assignedTo: 'user_finance_001',
    assignedToName: 'Vikram Patel',
    reminderDays: [45, 30, 15, 7, 1],
    notes: 'Review coverage amount and compare quotes from insurers',
    createdAt: format(addDays(today, -45), 'yyyy-MM-dd'),
    updatedAt: format(today, 'yyyy-MM-dd'),
  });
  
  // Fire NOC
  events.push({
    id: 'comp-fire-001',
    companyId: 'comp_001',
    projectId: 'proj_001',
    type: 'fire_noc',
    title: 'Fire Safety NOC Renewal',
    description: 'Fire safety certificate renewal from local fire department',
    dueDate: format(addDays(today, 60), 'yyyy-MM-dd'),
    status: 'pending',
    priority: 'critical',
    assignedTo: 'user_site_001',
    assignedToName: 'Rajesh Kumar',
    reminderDays: [90, 60, 30, 15, 7],
    createdAt: format(addDays(today, -60), 'yyyy-MM-dd'),
    updatedAt: format(today, 'yyyy-MM-dd'),
  });
  
  // Building plan approval
  events.push({
    id: 'comp-building-001',
    companyId: 'comp_001',
    projectId: 'proj_002',
    type: 'building_plan',
    title: 'Building Plan Approval Extension',
    description: 'Request extension for building plan approval validity',
    dueDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    status: 'pending',
    priority: 'critical',
    assignedTo: 'user_pm_001',
    assignedToName: 'Suresh Menon',
    reminderDays: [120, 90, 60, 30, 15],
    notes: 'Current approval expires in 4 months. Apply for extension.',
    createdAt: format(addDays(today, -30), 'yyyy-MM-dd'),
    updatedAt: format(today, 'yyyy-MM-dd'),
  });
  
  // Overdue item
  events.push({
    id: 'comp-overdue-001',
    companyId: 'comp_001',
    type: 'gst_return',
    title: 'GST GSTR-1 - Jan 2026 (OVERDUE)',
    description: 'Monthly outward supplies return - URGENT',
    dueDate: format(addDays(today, -5), 'yyyy-MM-dd'),
    status: 'overdue',
    priority: 'critical',
    assignedTo: 'user_accountant_001',
    assignedToName: 'Rahul Verma',
    reminderDays: [10, 5, 2, 1],
    notes: 'Late filing will attract penalties. Complete immediately.',
    createdAt: format(addDays(today, -35), 'yyyy-MM-dd'),
    updatedAt: format(today, 'yyyy-MM-dd'),
  });
  
  return events;
};

let mockEvents = generateMockEvents();

// Generate reminders from events
const generateReminders = (): ComplianceReminder[] => {
  const reminders: ComplianceReminder[] = [];
  const today = new Date();
  
  mockEvents.forEach(event => {
    if (event.status === 'completed' || event.status === 'waived') return;
    
    event.reminderDays.forEach((daysBefore, index) => {
      const dueDate = parseISO(event.dueDate);
      const reminderDate = addDays(dueDate, -daysBefore);
      
      // Only create reminders for past and near future
      if (reminderDate <= addDays(today, 7)) {
        reminders.push({
          id: `rem-${event.id}-${index}`,
          eventId: event.id,
          companyId: event.companyId,
          userId: event.assignedTo || 'user_001',
          scheduledFor: format(reminderDate, 'yyyy-MM-dd'),
          status: reminderDate < today ? 'sent' : 'scheduled',
          channel: index % 2 === 0 ? 'email' : 'in_app',
          message: `${event.title} is due in ${daysBefore} days (${format(dueDate, 'dd MMM yyyy')})`,
          sentAt: reminderDate < today ? format(reminderDate, 'yyyy-MM-dd') : undefined,
          createdAt: format(reminderDate, 'yyyy-MM-dd'),
        });
      }
    });
  });
  
  return reminders;
};

let mockReminders = generateReminders();

// Calculate stats
const calculateStats = (): ComplianceStats => {
  const today = new Date();
  const next7Days = addDays(today, 7);
  const next30Days = addDays(today, 30);
  
  const completed = mockEvents.filter(e => e.status === 'completed').length;
  const pending = mockEvents.filter(e => e.status === 'pending' || e.status === 'in_progress').length;
  const overdue = mockEvents.filter(e => e.status === 'overdue').length;
  
  const upcoming7Days = mockEvents.filter(e => {
    const due = parseISO(e.dueDate);
    return due >= today && due <= next7Days && e.status !== 'completed';
  }).length;
  
  const upcoming30Days = mockEvents.filter(e => {
    const due = parseISO(e.dueDate);
    return due >= today && due <= next30Days && e.status !== 'completed';
  }).length;
  
  const byType: Record<string, number> = {};
  const byPriority: Record<string, number> = {};
  
  mockEvents.forEach(e => {
    byType[e.type] = (byType[e.type] || 0) + 1;
    byPriority[e.priority] = (byPriority[e.priority] || 0) + 1;
  });
  
  return {
    totalEvents: mockEvents.length,
    completed,
    pending,
    overdue,
    upcoming7Days,
    upcoming30Days,
    byType,
    byPriority,
  };
};

export const complianceHandlers = [
  // Get all compliance events
  http.get('/api/compliance/events', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    const projectId = url.searchParams.get('projectId');
    
    let filtered = [...mockEvents];
    
    if (status) filtered = filtered.filter(e => e.status === status);
    if (type) filtered = filtered.filter(e => e.type === type);
    if (projectId) filtered = filtered.filter(e => e.projectId === projectId);
    
    return HttpResponse.json({
      success: true,
      data: filtered,
    });
  }),

  // Get event by ID
  http.get('/api/compliance/events/:id', async ({ params }) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    const { id } = params;
    const event = mockEvents.find(e => e.id === id);
    
    if (!event) {
      return HttpResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json({
      success: true,
      data: event,
    });
  }),

  // Create new event
  http.post('/api/compliance/events', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const data = await request.json() as ComplianceEventCreateInput;
    const today = new Date();
    
    const newEvent: ComplianceEvent = {
      id: `comp-${Date.now()}`,
      companyId: 'comp_001',
      ...data,
      status: 'pending',
      priority: data.priority || 'medium',
      reminderDays: data.reminderDays || [7, 3, 1],
      createdAt: format(today, 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
    };
    
    mockEvents.push(newEvent);
    
    return HttpResponse.json({
      success: true,
      data: newEvent,
      message: 'Compliance event created successfully',
    });
  }),

  // Update event
  http.put('/api/compliance/events/:id', async ({ params, request }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const { id } = params;
    const data = await request.json() as Partial<ComplianceEventCreateInput>;
    const today = new Date();
    
    const index = mockEvents.findIndex(e => e.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }
    
    mockEvents[index] = {
      ...mockEvents[index],
      ...data,
      updatedAt: format(today, 'yyyy-MM-dd'),
    };
    
    return HttpResponse.json({
      success: true,
      data: mockEvents[index],
      message: 'Compliance event updated successfully',
    });
  }),

  // Complete event
  http.patch('/api/compliance/events/:id/complete', async ({ params, request }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const { id } = params;
    const { notes } = await request.json() as { notes?: string };
    const today = new Date();
    
    const index = mockEvents.findIndex(e => e.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }
    
    mockEvents[index] = {
      ...mockEvents[index],
      status: 'completed',
      completedAt: format(today, 'yyyy-MM-dd'),
      completedBy: 'current_user',
      completionNotes: notes,
      updatedAt: format(today, 'yyyy-MM-dd'),
    };
    
    return HttpResponse.json({
      success: true,
      data: mockEvents[index],
      message: 'Compliance event marked as completed',
    });
  }),

  // Delete event
  http.delete('/api/compliance/events/:id', async ({ params }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const { id } = params;
    const index = mockEvents.findIndex(e => e.id === id);
    
    if (index === -1) {
      return HttpResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }
    
    mockEvents.splice(index, 1);
    
    return HttpResponse.json({
      success: true,
      message: 'Compliance event deleted successfully',
    });
  }),

  // Get calendar view
  http.get('/api/compliance/calendar', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const url = new URL(request.url);
    const year = parseInt(url.searchParams.get('year') || format(new Date(), 'yyyy'));
    const month = parseInt(url.searchParams.get('month') || format(new Date(), 'M')) - 1;
    const projectId = url.searchParams.get('projectId');
    
    const monthStart = startOfMonth(new Date(year, month));
    const monthEnd = endOfMonth(new Date(year, month));
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const calendarView: ComplianceCalendarView[] = days.map(day => {
      const dayEvents = mockEvents.filter(e => {
        const eventDate = parseISO(e.dueDate);
        const matchesDate = isSameDay(eventDate, day);
        const matchesProject = projectId ? e.projectId === projectId : true;
        return matchesDate && matchesProject;
      });
      
      return {
        date: format(day, 'yyyy-MM-dd'),
        events: dayEvents,
        summary: {
          total: dayEvents.length,
          overdue: dayEvents.filter(e => e.status === 'overdue').length,
          critical: dayEvents.filter(e => e.priority === 'critical').length,
          high: dayEvents.filter(e => e.priority === 'high').length,
        },
      };
    });
    
    return HttpResponse.json({
      success: true,
      data: calendarView,
    });
  }),

  // Get stats
  http.get('/api/compliance/stats', async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    return HttpResponse.json({
      success: true,
      data: calculateStats(),
    });
  }),

  // Get upcoming events
  http.get('/api/compliance/upcoming', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get('days') || '30');
    const today = new Date();
    const futureDate = addDays(today, days);
    
    const upcoming = mockEvents
      .filter(e => {
        const dueDate = parseISO(e.dueDate);
        return dueDate >= today && dueDate <= futureDate && e.status !== 'completed';
      })
      .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());
    
    return HttpResponse.json({
      success: true,
      data: upcoming,
    });
  }),

  // Get overdue events
  http.get('/api/compliance/overdue', async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const today = new Date();
    const overdue = mockEvents
      .filter(e => {
        const dueDate = parseISO(e.dueDate);
        return dueDate < today && e.status !== 'completed' && e.status !== 'waived';
      })
      .sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());
    
    return HttpResponse.json({
      success: true,
      data: overdue,
    });
  }),

  // Get reminders
  http.get('/api/compliance/reminders', async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    return HttpResponse.json({
      success: true,
      data: mockReminders,
    });
  }),

  // Snooze reminder
  http.patch('/api/compliance/events/:id/snooze', async ({ params, request }) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    const { id } = params;
    const { snoozeUntil } = await request.json() as { snoozeUntil: string };
    
    const reminders = mockReminders.filter(r => r.eventId === id);
    reminders.forEach(r => {
      r.snoozedUntil = snoozeUntil;
      r.status = 'snoozed';
    });
    
    return HttpResponse.json({
      success: true,
      message: 'Reminder snoozed successfully',
    });
  }),

  // Acknowledge reminder
  http.patch('/api/compliance/events/:id/acknowledge', async ({ params }) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    
    const { id } = params;
    const today = new Date();
    
    const reminders = mockReminders.filter(r => r.eventId === id);
    reminders.forEach(r => {
      r.acknowledgedAt = format(today, 'yyyy-MM-dd');
      r.status = 'acknowledged';
    });
    
    return HttpResponse.json({
      success: true,
      message: 'Reminder acknowledged',
    });
  }),

  // Create from template
  http.post('/api/compliance/events/from-template', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const { templateId, projectId, contractorId } = await request.json() as {
      templateId: string;
      projectId?: string;
      contractorId?: string;
    };
    
    const template = COMPLIANCE_TEMPLATES.find(t => t.id === templateId);
    if (!template) {
      return HttpResponse.json(
        { success: false, message: 'Template not found' },
        { status: 404 }
      );
    }
    
    const today = new Date();
    const dueDate = addDays(today, 30);
    
    const newEvent: ComplianceEvent = {
      id: `comp-${Date.now()}`,
      companyId: 'comp_001',
      projectId,
      contractorId,
      type: template.type,
      title: template.name,
      description: template.description,
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      status: 'pending',
      priority: template.defaultPriority,
      reminderDays: template.defaultReminderDays,
      createdAt: format(today, 'yyyy-MM-dd'),
      updatedAt: format(today, 'yyyy-MM-dd'),
    };
    
    mockEvents.push(newEvent);
    
    return HttpResponse.json({
      success: true,
      data: newEvent,
      message: 'Compliance event created from template',
    });
  }),

  // Bulk create from templates
  http.post('/api/compliance/events/bulk-create', async ({ request }) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const { projectId } = await request.json() as { projectId: string };
    const today = new Date();
    const createdEvents: ComplianceEvent[] = [];
    
    COMPLIANCE_TEMPLATES.forEach((template, index) => {
      const dueDate = addDays(today, 30 + index * 5);
      
      const newEvent: ComplianceEvent = {
        id: `comp-bulk-${Date.now()}-${index}`,
        companyId: 'comp_001',
        projectId,
        type: template.type,
        title: template.name,
        description: template.description,
        dueDate: format(dueDate, 'yyyy-MM-dd'),
        status: 'pending',
        priority: template.defaultPriority,
        reminderDays: template.defaultReminderDays,
        createdAt: format(today, 'yyyy-MM-dd'),
        updatedAt: format(today, 'yyyy-MM-dd'),
      };
      
      mockEvents.push(newEvent);
      createdEvents.push(newEvent);
    });
    
    return HttpResponse.json({
      success: true,
      data: createdEvents,
      message: `${createdEvents.length} compliance events created`,
    });
  }),
];
