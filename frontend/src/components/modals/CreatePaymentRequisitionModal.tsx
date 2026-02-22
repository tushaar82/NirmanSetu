import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Trash2, 
  FileUp, 
  Calculator,
  Building,
  IndianRupee,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { paymentsApi } from '@/api/payments.api';
import { useAuthStore } from '@/stores/authStore';

interface WorkItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

interface CreatePaymentRequisitionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Mock projects and contractors - in real app, fetch from API
const mockProjects = [
  { id: 'proj_001', name: 'Sunrise Residency Phase 1' },
  { id: 'proj_002', name: 'Metro Heights' },
];

const mockContractors = [
  { id: 'cont_001', name: 'ABC Construction Ltd' },
  { id: 'cont_002', name: 'XYZ Builders' },
];

export function CreatePaymentRequisitionModal({ open, onOpenChange }: CreatePaymentRequisitionModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const user = useAuthStore((state) => state.user);

  // Form state
  const [projectId, setProjectId] = useState('');
  const [contractorId, setContractorId] = useState('');
  const [billType, setBillType] = useState<'running' | 'final' | 'advance' | 'retention'>('running');
  const [billNumber, setBillNumber] = useState('');
  const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
  const [billPeriodFrom, setBillPeriodFrom] = useState('');
  const [billPeriodTo, setBillPeriodTo] = useState('');
  const [workDetails, setWorkDetails] = useState<WorkItem[]>([]);
  const [tdsRate, setTdsRate] = useState(2);
  const [gstRate, setGstRate] = useState(18);
  const [retentionRate, setRetentionRate] = useState(5);
  const [advanceDeduction, setAdvanceDeduction] = useState(0);
  const [otherDeductions, setOtherDeductions] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');

  // Calculated values
  const grossAmount = workDetails.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const tdsAmount = (grossAmount * tdsRate) / 100;
  const gstAmount = (grossAmount * gstRate) / 100;
  const retentionAmount = (grossAmount * retentionRate) / 100;
  const totalDeductions = tdsAmount + retentionAmount + advanceDeduction + otherDeductions;
  const netAmount = grossAmount - totalDeductions + gstAmount;

  const addWorkItem = () => {
    setWorkDetails([...workDetails, { 
      id: Date.now().toString(),
      description: '', 
      quantity: 0, 
      unit: '', 
      rate: 0, 
      amount: 0 
    }]);
  };

  const updateWorkItem = (index: number, field: keyof WorkItem, value: string | number) => {
    const updated = [...workDetails];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'quantity' || field === 'rate') {
      updated[index].amount = updated[index].quantity * updated[index].rate;
    }
    setWorkDetails(updated);
  };

  const removeWorkItem = (index: number) => {
    setWorkDetails(workDetails.filter((_, i) => i !== index));
  };

  const createMutation = useMutation({
    mutationFn: paymentsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-requisitions'] });
      onOpenChange(false);
      resetForm();
    },
  });

  const resetForm = () => {
    setStep(1);
    setProjectId('');
    setContractorId('');
    setBillType('running');
    setBillNumber('');
    setBillDate(new Date().toISOString().split('T')[0]);
    setBillPeriodFrom('');
    setBillPeriodTo('');
    setWorkDetails([]);
    setTdsRate(2);
    setGstRate(18);
    setRetentionRate(5);
    setAdvanceDeduction(0);
    setOtherDeductions(0);
    setRemarks('');
    setPriority('normal');
  };

  const onSubmit = () => {
    createMutation.mutate({
      projectId,
      contractorId,
      billType,
      billNumber,
      billDate,
      billPeriod: { from: billPeriodFrom, to: billPeriodTo },
      grossAmount,
      tdsAmount,
      gstAmount,
      retentionAmount,
      advanceDeduction,
      otherDeductions,
      netAmount,
      workDetails: workDetails.map(w => ({
        description: w.description,
        quantity: w.quantity,
        unit: w.unit,
        rate: w.rate,
        amount: w.amount,
      })),
      supportingDocuments: [],
      remarks,
      priority,
      requestedBy: user?.id || 'unknown',
    });
  };

  const totalSteps = 4;

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center space-x-2 mb-6">
      {[1, 2, 3, 4].map((s) => (
        <div key={s} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === s
                ? 'bg-primary text-primary-foreground'
                : step > s
                ? 'bg-primary/20 text-primary'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {step > s ? '✓' : s}
          </div>
          {s < totalSteps && (
            <div className={`w-12 h-0.5 mx-1 ${step > s ? 'bg-primary' : 'bg-muted'}`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Project & Contractor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Project *</label>
                  <Select value={projectId} onValueChange={setProjectId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockProjects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Contractor *</label>
                  <Select value={contractorId} onValueChange={setContractorId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select contractor" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockContractors.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Bill Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Bill Type *</label>
                  <Select value={billType} onValueChange={(v) => setBillType(v as typeof billType)}>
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

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bill Number *</label>
                    <Input placeholder="e.g., RB/2026/001" value={billNumber} onChange={(e) => setBillNumber(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bill Date *</label>
                    <Input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Period From *</label>
                    <Input type="date" value={billPeriodFrom} onChange={(e) => setBillPeriodFrom(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Period To *</label>
                    <Input type="date" value={billPeriodTo} onChange={(e) => setBillPeriodTo(e.target.value)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <IndianRupee className="h-4 w-4" />
                  Work Details
                </CardTitle>
                <CardDescription>Add work items that make up this bill</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {workDetails.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-4">No work items added</p>
                    <Button type="button" variant="outline" onClick={addWorkItem}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Work Item
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {workDetails.map((item, index) => (
                      <div key={item.id} className="grid grid-cols-12 gap-2 items-start p-4 border rounded-lg">
                        <div className="col-span-5 space-y-1">
                          <label className="text-xs">Description</label>
                          <Input 
                            placeholder="Work description" 
                            value={item.description}
                            onChange={(e) => updateWorkItem(index, 'description', e.target.value)}
                          />
                        </div>
                        <div className="col-span-2 space-y-1">
                          <label className="text-xs">Qty</label>
                          <Input 
                            type="number" 
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateWorkItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="col-span-2 space-y-1">
                          <label className="text-xs">Unit</label>
                          <Input 
                            placeholder="cum/sqm" 
                            value={item.unit}
                            onChange={(e) => updateWorkItem(index, 'unit', e.target.value)}
                          />
                        </div>
                        <div className="col-span-2 space-y-1">
                          <label className="text-xs">Rate (₹)</label>
                          <Input 
                            type="number"
                            step="0.01"
                            value={item.rate}
                            onChange={(e) => updateWorkItem(index, 'rate', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="col-span-1 flex items-end justify-end">
                          <Button type="button" variant="ghost" size="sm" onClick={() => removeWorkItem(index)} className="text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="col-span-12">
                          <p className="text-sm font-medium text-right">Amount: ₹{item.amount.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={addWorkItem}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Work Item
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Deductions & Taxes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">TDS Rate (%)</label>
                    <Select value={tdsRate.toString()} onValueChange={(v) => setTdsRate(parseFloat(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1% (Section 194C)</SelectItem>
                        <SelectItem value="2">2% (Section 194C - Corporate)</SelectItem>
                        <SelectItem value="10">10% (Section 194J)</SelectItem>
                        <SelectItem value="0">No TDS</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">TDS Amount: ₹{Math.round(tdsAmount).toLocaleString()}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">GST Rate (%)</label>
                    <Select value={gstRate.toString()} onValueChange={(v) => setGstRate(parseFloat(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5% (Construction)</SelectItem>
                        <SelectItem value="12">12% (Work Contracts)</SelectItem>
                        <SelectItem value="18">18% (Standard)</SelectItem>
                        <SelectItem value="28">28% (Higher Rate)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">GST Amount: ₹{Math.round(gstAmount).toLocaleString()}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Retention Rate (%)</label>
                  <Input type="number" value={retentionRate} onChange={(e) => setRetentionRate(parseFloat(e.target.value) || 0)} />
                  <p className="text-xs text-muted-foreground">Retention Amount: ₹{Math.round(retentionAmount).toLocaleString()}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Advance Deduction (₹)</label>
                    <Input type="number" value={advanceDeduction} onChange={(e) => setAdvanceDeduction(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Other Deductions (₹)</label>
                    <Input type="number" value={otherDeductions} onChange={(e) => setOtherDeductions(parseFloat(e.target.value) || 0)} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-base">Amount Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gross Amount</span>
                  <span className="font-medium">₹{Math.round(grossAmount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Total Deductions</span>
                  <span>₹{Math.round(totalDeductions).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Add: GST</span>
                  <span>₹{Math.round(gstAmount).toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Net Payable</span>
                  <span className="text-primary">₹{Math.round(netAmount).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Additional Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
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

                <div className="space-y-2">
                  <label className="text-sm font-medium">Remarks</label>
                  <Textarea 
                    placeholder="Add any additional notes or remarks..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <FileUp className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Drag and drop supporting documents here, or click to browse</p>
                  <Button type="button" variant="outline" size="sm" className="mt-4">
                    Upload Documents
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary">
              <CardHeader>
                <CardTitle className="text-base">Review & Submit</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Bill Number</span>
                  <span className="font-medium">{billNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Bill Type</span>
                  <span className="font-medium capitalize">{billType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Contractor</span>
                  <span className="font-medium">{mockContractors.find(c => c.id === contractorId)?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Work Items</span>
                  <span className="font-medium">{workDetails.length} items</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Net Payable</span>
                  <span className="text-primary">₹{Math.round(netAmount).toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  This requisition will go through the approval workflow before payment can be processed.
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Payment Requisition</DialogTitle>
          <DialogDescription>Create a new payment requisition for contractor bills</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {renderStepIndicator()}
          {renderStep()}

          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            
            {step < totalSteps ? (
              <Button type="button" onClick={() => setStep(step + 1)}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={onSubmit} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating...' : 'Submit Requisition'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
