import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import {
  Plus,
  Search,
  Filter,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  IndianRupee,
  Eye,
  MoreVertical,
  Download
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { paymentsApi } from '@/api/payments.api';
import { projectsApi } from '@/api/projects.api';
import type { PaymentRequisition, PaymentRequisitionCreateInput } from '@/types';

// Mock contractors API for now
const mockContractors = [
  { id: 'cont_001', name: 'ABC Construction Ltd' },
  { id: 'cont_002', name: 'XYZ Builders' },
];

// Status Badge Component
const RequisitionStatusBadge: React.FC<{ status: PaymentRequisition['status'] }> = ({ status }) => {
  const config = {
    draft: { class: 'bg-gray-100 text-gray-800', icon: Clock, label: 'Draft' },
    submitted: { class: 'bg-blue-100 text-blue-800', icon: Clock, label: 'Pending' },
    under_review: { class: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Under Review' },
    approved: { class: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Approved' },
    rejected: { class: 'bg-red-100 text-red-800', icon: XCircle, label: 'Rejected' },
    partially_paid: { class: 'bg-orange-100 text-orange-800', icon: IndianRupee, label: 'Partially Paid' },
    paid: { class: 'bg-purple-100 text-purple-800', icon: CheckCircle, label: 'Paid' },
  };
  
  const { class: className, icon: Icon, label } = config[status];
  return (
    <Badge className={className}>
      <Icon className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  );
};

// Priority Badge
const PriorityBadge: React.FC<{ priority: PaymentRequisition['priority'] }> = ({ priority }) => {
  const config = {
    low: { class: 'bg-gray-100 text-gray-700', label: 'Low' },
    normal: { class: 'bg-blue-100 text-blue-700', label: 'Normal' },
    high: { class: 'bg-orange-100 text-orange-700', label: 'High' },
    urgent: { class: 'bg-red-100 text-red-700', label: 'Urgent' },
  };
  
  return <Badge variant="outline" className={config[priority].class}>{config[priority].label}</Badge>;
};

// Payment Requisition Form
interface RequisitionFormProps {
  open: boolean;
  onClose: () => void;
}

const RequisitionForm: React.FC<RequisitionFormProps> = ({ open, onClose }) => {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  
  const { data: contractors } = useQuery({
    queryKey: ['contractors'],
    queryFn: async () => mockContractors,
  });
  
  const { data: projectsResponse } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects(),
  });
  const projects = projectsResponse?.data?.data || [];
  
  const createMutation = useMutation({
    mutationFn: (data: PaymentRequisitionCreateInput) => paymentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-requisitions'] });
      toast({ title: 'Success', description: 'Payment requisition created successfully' });
      onClose();
      setStep(1);
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create requisition', variant: 'destructive' });
    },
  });
  
  const initialFormData: PaymentRequisitionCreateInput = {
    contractorId: '',
    projectId: '',
    billType: 'running',
    billNumber: '',
    billDate: format(new Date(), 'yyyy-MM-dd'),
    billPeriod: { from: '', to: '' },
    grossAmount: 0,
    tdsAmount: 0,
    gstAmount: 0,
    retentionAmount: 0,
    advanceDeduction: 0,
    otherDeductions: 0,
    netAmount: 0,
    workDetails: [],
    supportingDocuments: [],
    remarks: '',
    priority: 'normal',
    requestedBy: user?.id || '',
  };
  
  const [formData, setFormData] = useState<PaymentRequisitionCreateInput>(initialFormData);
  
  const calculateNetAmount = () => {
    const gross = formData.grossAmount;
    const deductions = 
      formData.tdsAmount + 
      formData.retentionAmount + 
      formData.advanceDeduction + 
      formData.otherDeductions;
    const net = gross + formData.gstAmount - deductions;
    setFormData(prev => ({ ...prev, netAmount: Math.max(0, net) }));
  };
  
  const addWorkDetail = () => {
    setFormData(prev => ({
      ...prev,
      workDetails: [
        ...prev.workDetails,
        { description: '', quantity: 0, unit: 'cum', rate: 0, amount: 0 },
      ],
    }));
  };
  
  const updateWorkDetail = (idx: number, field: string, value: string | number) => {
    const updated = [...formData.workDetails];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === 'quantity' || field === 'rate') {
      updated[idx].amount = updated[idx].quantity * updated[idx].rate;
    }
    setFormData(prev => ({ ...prev, workDetails: updated }));
  };
  
  const handleSubmit = () => {
    createMutation.mutate(formData);
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Payment Requisition</DialogTitle>
          <DialogDescription>Step {step} of 3</DialogDescription>
        </DialogHeader>
        
        <Progress value={step * 33.33} className="mb-4" />
        
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-semibold">1. Basic Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Project</Label>
                <Select
                  value={formData.projectId}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, projectId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects?.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Contractor</Label>
                <Select
                  value={formData.contractorId}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, contractorId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select contractor" />
                  </SelectTrigger>
                  <SelectContent>
                    {contractors?.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bill Type</Label>
                <Select
                  value={formData.billType}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, billType: v as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="running">Running Bill</SelectItem>
                    <SelectItem value="final">Final Bill</SelectItem>
                    <SelectItem value="advance">Advance</SelectItem>
                    <SelectItem value="retention">Retention Release</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, priority: v as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bill Number</Label>
                <Input
                  placeholder="e.g., RB/2026/001"
                  value={formData.billNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, billNumber: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Bill Date</Label>
                <Input
                  type="date"
                  value={formData.billDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, billDate: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bill Period From</Label>
                <Input
                  type="date"
                  value={formData.billPeriod.from}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    billPeriod: { ...prev.billPeriod, from: e.target.value }
                  }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Bill Period To</Label>
                <Input
                  type="date"
                  value={formData.billPeriod.to}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    billPeriod: { ...prev.billPeriod, to: e.target.value }
                  }))}
                />
              </div>
            </div>
          </div>
        )}
        
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-semibold">2. Work Details</h3>
            
            <Button type="button" variant="outline" onClick={addWorkDetail} className="w-full">
              + Add Work Item
            </Button>
            
            {formData.workDetails.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="p-4 space-y-3">
                  <Input
                    placeholder="Work description"
                    value={item.description}
                    onChange={(e) => updateWorkDetail(idx, 'description', e.target.value)}
                  />
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <Label className="text-xs">Qty</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateWorkDetail(idx, 'quantity', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Unit</Label>
                      <Select
                        value={item.unit}
                        onValueChange={(v) => updateWorkDetail(idx, 'unit', v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cum">Cum</SelectItem>
                          <SelectItem value="sqm">Sqm</SelectItem>
                          <SelectItem value="m">M</SelectItem>
                          <SelectItem value="nos">Nos</SelectItem>
                          <SelectItem value="kg">Kg</SelectItem>
                          <SelectItem value="ton">Ton</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Rate (₹)</Label>
                      <Input
                        type="number"
                        value={item.rate}
                        onChange={(e) => updateWorkDetail(idx, 'rate', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Amount (₹)</Label>
                      <Input value={item.amount.toLocaleString('en-IN')} disabled />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-semibold">3. Financial Summary</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Gross Amount (₹)</Label>
                <Input
                  type="number"
                  value={formData.grossAmount}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      grossAmount: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>GST Amount (₹)</Label>
                <Input
                  type="number"
                  value={formData.gstAmount}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      gstAmount: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
            </div>
            
            <Separator />
            
            <h4 className="text-sm font-medium text-muted-foreground">Deductions</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>TDS Amount (₹)</Label>
                <Input
                  type="number"
                  value={formData.tdsAmount}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      tdsAmount: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Retention Amount (₹)</Label>
                <Input
                  type="number"
                  value={formData.retentionAmount}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      retentionAmount: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Advance Deduction (₹)</Label>
                <Input
                  type="number"
                  value={formData.advanceDeduction}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      advanceDeduction: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Other Deductions (₹)</Label>
                <Input
                  type="number"
                  value={formData.otherDeductions}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      otherDeductions: parseFloat(e.target.value) || 0 
                    }));
                    setTimeout(calculateNetAmount, 0);
                  }}
                />
              </div>
            </div>
            
            <Separator />
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Net Payable Amount:</span>
                <span className="text-2xl font-bold text-blue-700">
                  ₹{formData.netAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                placeholder="Any additional notes or justifications..."
                value={formData.remarks}
                onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
              />
            </div>
          </div>
        )}
        
        <DialogFooter>
          <div className="flex justify-between w-full">
            <Button
              variant="outline"
              onClick={() => step > 1 ? setStep(step - 1) : onClose()}
              disabled={createMutation.isPending}
            >
              {step > 1 ? 'Previous' : 'Cancel'}
            </Button>
            
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)}>Next</Button>
            ) : (
              <Button 
                onClick={handleSubmit}
                disabled={createMutation.isPending || formData.netAmount <= 0}
              >
                {createMutation.isPending ? 'Submitting...' : 'Submit for Approval'}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Approval Workflow View
const ApprovalWorkflowView: React.FC<{ requisition: PaymentRequisition }> = ({ requisition }) => {
  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Approval Workflow</h3>
      
      <div className="relative">
        {requisition.approvalWorkflow.map((stage, idx) => (
          <div key={stage.id} className="flex gap-4 mb-4 relative">
            {idx !== requisition.approvalWorkflow.length - 1 && (
              <div className="absolute left-4 top-8 w-0.5 h-full bg-gray-200" />
            )}
            
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center z-10
              ${stage.status === 'approved' ? 'bg-green-500 text-white' : 
                stage.status === 'rejected' ? 'bg-red-500 text-white' :
                stage.status === 'pending' ? 'bg-yellow-500 text-white' :
                'bg-gray-200 text-gray-600'}
            `}>
              {idx + 1}
            </div>
            
            <div className="flex-1 pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{stage.role}</p>
                  {stage.approverName && (
                    <p className="text-sm text-muted-foreground">{stage.approverName}</p>
                  )}
                </div>
                <Badge 
                  variant={stage.status === 'approved' ? 'default' : 
                          stage.status === 'rejected' ? 'destructive' : 'outline'}
                >
                  {stage.status}
                </Badge>
              </div>
              
              {stage.approvedAt && (
                <p className="text-xs text-muted-foreground mt-1">
                  {format(parseISO(stage.approvedAt), 'dd MMM yyyy, h:mm a')}
                </p>
              )}
              
              {stage.remarks && (
                <p className="text-sm mt-2 bg-muted p-2 rounded">{stage.remarks}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Requisition Detail Modal
interface RequisitionDetailProps {
  requisition: PaymentRequisition | null;
  onClose: () => void;
}

const RequisitionDetail: React.FC<RequisitionDetailProps> = ({ requisition, onClose }) => {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const [activeTab, setActiveTab] = useState('details');
  
  if (!requisition) return null;
  
  const approveMutation = useMutation({
    mutationFn: ({ id, remarks }: { id: string; remarks: string }) =>
      paymentsApi.approve(id, {
        approverId: user?.id || '',
        remarks
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-requisitions'] });
      toast({ title: 'Success', description: 'Requisition approved' });
      onClose();
    },
  });
  
  const rejectMutation = useMutation({
    mutationFn: ({ id, remarks }: { id: string; remarks: string }) =>
      paymentsApi.reject(id, { remarks }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-requisitions'] });
      toast({ title: 'Success', description: 'Requisition rejected' });
      onClose();
    },
  });
  
  const canApprove = () => {
    const currentStage = requisition.approvalWorkflow.find(s => s.status === 'pending');
    if (!currentStage) return false;
    return currentStage.role === user?.role;
  };
  
  return (
    <Dialog open={!!requisition} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle>Payment Requisition</DialogTitle>
              <DialogDescription>
                {requisition.billNumber} • {requisition.contractorName}
              </DialogDescription>
            </div>
            <RequisitionStatusBadge status={requisition.status} />
          </div>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="workflow">Approval Workflow</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>
          
          <TabsContent value="details" className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Gross Amount</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xl font-bold">₹{requisition.grossAmount.toLocaleString('en-IN')}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Deductions</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xl font-bold text-red-600">
                    ₹{(requisition.tdsAmount + requisition.retentionAmount + 
                      requisition.advanceDeduction + requisition.otherDeductions).toLocaleString('en-IN')}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Net Payable</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xl font-bold text-green-600">₹{requisition.netAmount.toLocaleString('en-IN')}</p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Bill Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Bill Type:</span>
                  <p className="capitalize">{requisition.billType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Bill Date:</span>
                  <p>{format(parseISO(requisition.billDate), 'dd MMM yyyy')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Bill Period:</span>
                  <p>{format(parseISO(requisition.billPeriod.from), 'dd MMM')} - {format(parseISO(requisition.billPeriod.to), 'dd MMM yyyy')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Priority:</span>
                  <PriorityBadge priority={requisition.priority} />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Deductions Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>TDS</span>
                  <span>₹{requisition.tdsAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Retention</span>
                  <span>₹{requisition.retentionAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Advance Deduction</span>
                  <span>₹{requisition.advanceDeduction.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Other Deductions</span>
                  <span>₹{requisition.otherDeductions.toLocaleString('en-IN')}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Net Amount</span>
                  <span>₹{requisition.netAmount.toLocaleString('en-IN')}</span>
                </div>
              </CardContent>
            </Card>
            
            {requisition.remarks && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Remarks</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{requisition.remarks}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="workflow">
            <ApprovalWorkflowView requisition={requisition} />
          </TabsContent>
          
          <TabsContent value="documents">
            <div className="space-y-4">
              <h3 className="font-semibold">Supporting Documents</h3>
              {requisition.supportingDocuments.length === 0 ? (
                <p className="text-muted-foreground">No documents attached</p>
              ) : (
                <div className="space-y-2">
                  {requisition.supportingDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.type}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        {canApprove() && requisition.status === 'under_review' && (
          <DialogFooter className="flex-col gap-2">
            <Textarea
              placeholder="Add remarks (optional)"
              value={approvalRemarks}
              onChange={(e) => setApprovalRemarks(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => rejectMutation.mutate({ id: requisition.id, remarks: approvalRemarks })}
                disabled={rejectMutation.isPending}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
              <Button
                onClick={() => approveMutation.mutate({ id: requisition.id, remarks: approvalRemarks })}
                disabled={approveMutation.isPending}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

// Main Payment Requisitions Page
const PaymentRequisitionsPage: React.FC = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedRequisition, setSelectedRequisition] = useState<PaymentRequisition | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const { data: requisitions, isLoading } = useQuery({
    queryKey: ['payment-requisitions'],
    queryFn: () => paymentsApi.getAll(),
  });
  
  const filteredRequisitions = requisitions?.filter((req: PaymentRequisition) => {
    const matchesSearch =
      req.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.contractorName || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  
  const stats = {
    total: requisitions?.length || 0,
    pending: requisitions?.filter((r: PaymentRequisition) => r.status === 'submitted' || r.status === 'under_review').length || 0,
    approved: requisitions?.filter((r: PaymentRequisition) => r.status === 'approved').length || 0,
    totalValue: requisitions?.reduce((sum: number, r: PaymentRequisition) => sum + r.netAmount, 0) || 0,
  };
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Payment Requisitions</h1>
          <p className="text-muted-foreground">
            Manage contractor payment requests with multi-level approval workflow
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Requisition
        </Button>
      </div>
      
      {/* Statistics */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Requisitions</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending Approval</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-2xl font-bold text-blue-600">₹{(stats.totalValue / 100000).toFixed(2)}L</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by bill number or contractor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="submitted">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {/* Requisitions Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bill Number</TableHead>
                <TableHead>Contractor</TableHead>
                <TableHead>Bill Period</TableHead>
                <TableHead>Gross Amount</TableHead>
                <TableHead>Net Payable</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">Loading...</TableCell>
                </TableRow>
              ) : filteredRequisitions?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No requisitions found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequisitions?.map((req: PaymentRequisition) => (
                  <TableRow key={req.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedRequisition(req)}>
                    <TableCell className="font-medium">{req.billNumber}</TableCell>
                    <TableCell>{req.contractorName}</TableCell>
                    <TableCell>
                      {format(parseISO(req.billPeriod.from), 'dd MMM')} - {format(parseISO(req.billPeriod.to), 'dd MMM')}
                    </TableCell>
                    <TableCell>₹{req.grossAmount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="font-semibold">₹{req.netAmount.toLocaleString('en-IN')}</TableCell>
                    <TableCell><RequisitionStatusBadge status={req.status} /></TableCell>
                    <TableCell><PriorityBadge priority={req.priority} /></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedRequisition(req)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Create Modal */}
      {isCreateOpen && (
        <RequisitionForm open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      )}
      
      {/* Detail Modal */}
      {selectedRequisition && (
        <RequisitionDetail 
          requisition={selectedRequisition} 
          onClose={() => setSelectedRequisition(null)} 
        />
      )}
    </div>
  );
};

export default PaymentRequisitionsPage;
