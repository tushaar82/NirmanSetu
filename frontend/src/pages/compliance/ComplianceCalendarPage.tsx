import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, parseISO } from 'date-fns';
import { 
  Calendar, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Plus, 
  Filter,
  ChevronLeft,
  ChevronRight,
  Bell,
  MoreVertical,
  X
} from 'lucide-react';
import { complianceApi } from '@/api/compliance.api';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ComplianceEvent, ComplianceEventCreateInput } from '@/types/compliance';
import { 
  getPriorityColor, 
  getStatusColor, 
  calculateDaysUntilDue,
  isOverdue,
  COMPLIANCE_TEMPLATES 
} from '@/types/compliance';

// Priority Badge Component
const PriorityBadge: React.FC<{ priority: ComplianceEvent['priority'] }> = ({ priority }) => (
  <Badge className={getPriorityColor(priority)}>
    {priority.charAt(0).toUpperCase() + priority.slice(1)}
  </Badge>
);

// Status Badge Component
const StatusBadge: React.FC<{ status: ComplianceEvent['status'] }> = ({ status }) => (
  <Badge className={getStatusColor(status)}>
    {status.replace('_', ' ').toUpperCase()}
  </Badge>
);

// Event Card Component
const EventCard: React.FC<{ 
  event: ComplianceEvent; 
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ event, onComplete, onDelete }) => {
  const daysUntil = calculateDaysUntilDue(event.dueDate);
  const overdue = isOverdue(event.dueDate);
  
  return (
    <Card className={`mb-3 ${overdue ? 'border-red-300 bg-red-50/30' : ''}`}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-semibold text-sm">{event.title}</h4>
              <StatusBadge status={event.status} />
              <PriorityBadge priority={event.priority} />
            </div>
            <p className="text-xs text-muted-foreground mb-2">{event.description}</p>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Due: {format(parseISO(event.dueDate), 'dd MMM yyyy')}
              </span>
              {overdue ? (
                <span className="text-red-600 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {Math.abs(daysUntil)} days overdue
                </span>
              ) : (
                <span className={`flex items-center gap-1 ${daysUntil <= 3 ? 'text-orange-600' : 'text-muted-foreground'}`}>
                  <Clock className="w-3 h-3" />
                  {daysUntil === 0 ? 'Due today' : `${daysUntil} days left`}
                </span>
              )}
              {event.assignedToName && (
                <span className="text-muted-foreground">
                  Assigned: {event.assignedToName}
                </span>
              )}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {event.status !== 'completed' && (
                <DropdownMenuItem onClick={() => onComplete(event.id)}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark Complete
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onDelete(event.id)} className="text-red-600">
                <X className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
};

// Create Event Modal
const CreateEventModal: React.FC<{ 
  open: boolean; 
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [useTemplate, setUseTemplate] = useState(true);
  
  const [formData, setFormData] = useState<ComplianceEventCreateInput>({
    type: 'rera_qpr',
    title: '',
    description: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    priority: 'medium',
    reminderDays: [7, 3, 1],
  });
  
  const createMutation = useMutation({
    mutationFn: complianceApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance'] });
      toast({ title: 'Success', description: 'Compliance event created' });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create event', variant: 'destructive' });
    },
  });
  
  const resetForm = () => {
    setFormData({
      type: 'rera_qpr',
      title: '',
      description: '',
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      priority: 'medium',
      reminderDays: [7, 3, 1],
    });
  };
  
  const handleTemplateSelect = (templateId: string) => {
    const template = COMPLIANCE_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setFormData({
        ...formData,
        type: template.type,
        title: template.name,
        description: template.description,
        priority: template.defaultPriority,
        reminderDays: template.defaultReminderDays,
      });
    }
  };
  
  const handleSubmit = () => {
    if (!formData.title || !formData.dueDate) {
      toast({ title: 'Error', description: 'Title and due date are required', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Compliance Event</DialogTitle>
          <DialogDescription>Add a new compliance deadline or reminder</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              id="useTemplate" 
              checked={useTemplate}
              onChange={(e) => setUseTemplate(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="useTemplate">Use Template</Label>
          </div>
          
          {useTemplate && (
            <div className="space-y-2">
              <Label>Select Template</Label>
              <Select onValueChange={handleTemplateSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  {COMPLIANCE_TEMPLATES.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input 
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter event title"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter description"
              rows={3}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Due Date *</Label>
              <Input 
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(v) => setFormData({ ...formData, priority: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Reminder Days (before due date)</Label>
            <Input 
              value={formData.reminderDays?.join(', ')}
              onChange={(e) => setFormData({ 
                ...formData, 
                reminderDays: e.target.value.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n))
              })}
              placeholder="e.g., 30, 15, 7, 1"
            />
            <p className="text-xs text-muted-foreground">Comma-separated days</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            Create Event
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Compliance Calendar Page
const ComplianceCalendarPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Fetch all events
  const { data: events } = useQuery({
    queryKey: ['compliance', 'events', statusFilter],
    queryFn: () => complianceApi.getAll(statusFilter !== 'all' ? { status: statusFilter } : undefined),
  });
  
  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['compliance', 'stats'],
    queryFn: () => complianceApi.getStats(),
  });
  
  // Fetch upcoming events
  const { data: upcomingEvents } = useQuery({
    queryKey: ['compliance', 'upcoming'],
    queryFn: () => complianceApi.getUpcoming(30),
  });
  
  // Fetch overdue events
  const { data: overdueEvents } = useQuery({
    queryKey: ['compliance', 'overdue'],
    queryFn: () => complianceApi.getOverdue(),
  });
  
  // Complete mutation
  const completeMutation = useMutation({
    mutationFn: (id: string) => complianceApi.complete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance'] });
      toast({ title: 'Success', description: 'Event marked as completed' });
    },
  });
  
  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => complianceApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance'] });
      toast({ title: 'Success', description: 'Event deleted' });
    },
  });
  
  // Calendar data
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const getEventsForDate = (date: Date) => {
    return events?.filter(e => isSameDay(parseISO(e.dueDate), date)) || [];
  };
  
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  
  // Calculate completion rate
  const completionRate = stats ? Math.round((stats.completed / stats.totalEvents) * 100) : 0;
  
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Compliance Calendar</h1>
          <p className="text-muted-foreground">
            Track statutory deadlines, license renewals, and regulatory filings
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Event
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Events</p>
            <p className="text-2xl font-bold">{stats?.totalEvents || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold text-green-600">{stats?.completed || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-blue-600">{stats?.pending || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground text-red-600">Overdue</p>
            <p className="text-2xl font-bold text-red-600">{stats?.overdue || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Next 30 Days</p>
            <p className="text-2xl font-bold text-orange-600">{stats?.upcoming30Days || 0}</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Completion Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Overall Compliance Rate</span>
            <span className="text-sm font-bold">{completionRate}%</span>
          </div>
          <Progress value={completionRate} className="h-2" />
        </CardContent>
      </Card>
      
      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Compliance Calendar</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={prevMonth}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="font-medium min-w-[150px] text-center">
                  {format(currentMonth, 'MMMM yyyy')}
                </span>
                <Button variant="outline" size="sm" onClick={nextMonth}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-medium py-2 text-muted-foreground">
                  {day}
                </div>
              ))}
              {calendarDays.map((date, idx) => {
                const dayEvents = getEventsForDate(date);
                
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDate(date)}
                    className={`
                      min-h-[80px] p-2 border rounded-lg cursor-pointer hover:bg-muted/50
                      ${isSameDay(date, new Date()) ? 'bg-blue-50 border-blue-200' : ''}
                      ${selectedDate && isSameDay(date, selectedDate) ? 'ring-2 ring-primary' : ''}
                    `}
                  >
                    <div className="text-sm font-medium mb-1">{format(date, 'd')}</div>
                    {dayEvents.length > 0 && (
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map(event => (
                          <div
                            key={event.id}
                            className={`
                              text-[10px] px-1 py-0.5 rounded truncate
                              ${event.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                              ${event.status === 'overdue' ? 'bg-red-100 text-red-800' : ''}
                              ${event.priority === 'critical' && event.status !== 'completed' ? 'bg-red-100 text-red-800' : ''}
                              ${event.priority !== 'critical' && event.status === 'pending' ? 'bg-blue-100 text-blue-800' : ''}
                            `}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[10px] text-muted-foreground text-center">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        
        {/* Side Panel */}
        <div className="space-y-4">
          {/* Filter */}
          <Card>
            <CardContent className="p-4">
              <Label className="mb-2 block">Filter by Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
          
          {/* Tabs */}
          <Tabs defaultValue="upcoming">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upcoming">
                <Bell className="w-4 h-4 mr-1" />
                Upcoming
              </TabsTrigger>
              <TabsTrigger value="overdue">
                <AlertTriangle className="w-4 h-4 mr-1" />
                Overdue
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="upcoming" className="mt-4">
              <ScrollArea className="h-[400px]">
                {upcomingEvents?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <p>No upcoming events</p>
                  </div>
                ) : (
                  upcomingEvents?.map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onComplete={(id) => completeMutation.mutate(id)}
                      onDelete={(id) => deleteMutation.mutate(id)}
                    />
                  ))
                )}
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="overdue" className="mt-4">
              <ScrollArea className="h-[400px]">
                {overdueEvents?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <p>No overdue events</p>
                  </div>
                ) : (
                  overdueEvents?.map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onComplete={(id) => completeMutation.mutate(id)}
                      onDelete={(id) => deleteMutation.mutate(id)}
                    />
                  ))
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      
      {/* Selected Date Events */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Events for {format(selectedDate, 'dd MMMM yyyy')}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setSelectedDate(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {getEventsForDate(selectedDate).length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No events for this date</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {getEventsForDate(selectedDate).map(event => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onComplete={(id) => completeMutation.mutate(id)}
                    onDelete={(id) => deleteMutation.mutate(id)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Create Modal */}
      <CreateEventModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
};

export default ComplianceCalendarPage;
