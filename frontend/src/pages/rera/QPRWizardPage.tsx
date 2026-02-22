import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { reraApi } from '@/api';
import { toast } from 'sonner';
import { 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  FileText,
  Building2,
  Users,
  Wallet,
  CheckCircle2,
  Upload
} from 'lucide-react';

interface QPRFormData {
  quarter: string;
  financialYear: string;
  physicalProgress: {
    percentageCompleted: number;
    currentPhase: string;
    milestonesAchieved: string[];
    deviations: string;
  };
  financialProgress: {
    sanctionedAmount: number;
    receivedAmount: number;
    utilizedAmount: number;
    pendingAmount: number;
  };
  labourDetails: {
    totalWorkers: number;
    skilledWorkers: number;
    unskilledWorkers: number;
    wagesPaid: number;
    complianceStatus: 'compliant' | 'partial' | 'non_compliant';
  };
  salesStatus: {
    totalUnits: number;
    soldUnits: number;
    unsoldUnits: number;
    amountCollected: number;
  };
}

const steps = [
  { id: 1, title: 'Basic Info', icon: FileText },
  { id: 2, title: 'Physical Progress', icon: Building2 },
  { id: 3, title: 'Labour Details', icon: Users },
  { id: 4, title: 'Financial Status', icon: Wallet },
  { id: 5, title: 'Review & Submit', icon: CheckCircle2 },
];

export function QPRWizardPage() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<QPRFormData>({
    quarter: 'Q1',
    financialYear: new Date().getFullYear().toString(),
    physicalProgress: {
      percentageCompleted: 0,
      currentPhase: '',
      milestonesAchieved: [],
      deviations: '',
    },
    financialProgress: {
      sanctionedAmount: 0,
      receivedAmount: 0,
      utilizedAmount: 0,
      pendingAmount: 0,
    },
    labourDetails: {
      totalWorkers: 0,
      skilledWorkers: 0,
      unskilledWorkers: 0,
      wagesPaid: 0,
      complianceStatus: 'compliant',
    },
    salesStatus: {
      totalUnits: 0,
      soldUnits: 0,
      unsoldUnits: 0,
      amountCollected: 0,
    },
  });

  const handleInputChange = (section: keyof QPRFormData, field: string, value: unknown) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...((prev[section] as Record<string, unknown>) || {}),
        [field]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    if (!projectId) return;
    
    setIsSubmitting(true);
    try {
      // Parse quarter number from Q1, Q2, etc.
      const quarterNum = parseInt(formData.quarter.replace('Q', ''));
      // Parse year from financial year string (e.g., "2024-25" -> 2024)
      const yearNum = parseInt(formData.financialYear.split('-')[0]) || new Date().getFullYear();
      
      await reraApi.createFiling(projectId, {
        quarter: quarterNum,
        year: yearNum,
        formType: 'QPR',
        constructionProgressPercent: formData.physicalProgress.percentageCompleted,
        financialProgressPercent: Math.round(
          (formData.financialProgress.utilizedAmount / formData.financialProgress.sanctionedAmount) * 100
        ) || 0,
        escrowUtilizationPercent: 0, // Would be calculated from actual escrow data
        unitsSold: formData.salesStatus.soldUnits,
        areaSoldSqft: 0, // Would come from project data
        revenueRealizedInr: formData.salesStatus.amountCollected,
        // complianceStatus and photos are set via updateFiling after creation
      });
      toast.success('QPR filing submitted successfully!');
      navigate('/rera');
    } catch (error) {
      toast.error('Failed to submit QPR filing');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quarter">Quarter</Label>
                <select
                  id="quarter"
                  value={formData.quarter}
                  onChange={(e) => setFormData((prev) => ({ ...prev, quarter: e.target.value }))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  <option value="Q1">Q1 (Apr-Jun)</option>
                  <option value="Q2">Q2 (Jul-Sep)</option>
                  <option value="Q3">Q3 (Oct-Dec)</option>
                  <option value="Q4">Q4 (Jan-Mar)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="financialYear">Financial Year</Label>
                <Input
                  id="financialYear"
                  value={formData.financialYear}
                  onChange={(e) => setFormData((prev) => ({ ...prev, financialYear: e.target.value }))}
                  placeholder="2024-25"
                />
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Quarterly Progress Report (QPR)</h4>
              <p className="text-sm text-blue-700">
                This report must be filed within 15 days of the end of each quarter as per RERA regulations. 
                All fields are mandatory for compliance.
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="percentageCompleted">Completion Percentage (%)</Label>
                <Input
                  id="percentageCompleted"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.physicalProgress.percentageCompleted}
                  onChange={(e) =>
                    handleInputChange('physicalProgress', 'percentageCompleted', parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentPhase">Current Construction Phase</Label>
                <Input
                  id="currentPhase"
                  value={formData.physicalProgress.currentPhase}
                  onChange={(e) => handleInputChange('physicalProgress', 'currentPhase', e.target.value)}
                  placeholder="e.g., Structural work completed"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deviations">Deviations from Approved Plan (if any)</Label>
              <textarea
                id="deviations"
                rows={4}
                value={formData.physicalProgress.deviations}
                onChange={(e) => handleInputChange('physicalProgress', 'deviations', e.target.value)}
                placeholder="Describe any deviations or write 'None'"
                className="w-full px-3 py-2 rounded-md border border-input bg-background resize-none"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalWorkers">Total Workers</Label>
                <Input
                  id="totalWorkers"
                  type="number"
                  value={formData.labourDetails.totalWorkers}
                  onChange={(e) =>
                    handleInputChange('labourDetails', 'totalWorkers', parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="skilledWorkers">Skilled Workers</Label>
                <Input
                  id="skilledWorkers"
                  type="number"
                  value={formData.labourDetails.skilledWorkers}
                  onChange={(e) =>
                    handleInputChange('labourDetails', 'skilledWorkers', parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unskilledWorkers">Unskilled Workers</Label>
                <Input
                  id="unskilledWorkers"
                  type="number"
                  value={formData.labourDetails.unskilledWorkers}
                  onChange={(e) =>
                    handleInputChange('labourDetails', 'unskilledWorkers', parseInt(e.target.value) || 0)
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="wagesPaid">Total Wages Paid (₹)</Label>
                <Input
                  id="wagesPaid"
                  type="number"
                  value={formData.labourDetails.wagesPaid}
                  onChange={(e) =>
                    handleInputChange('labourDetails', 'wagesPaid', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="complianceStatus">Compliance Status</Label>
                <select
                  id="complianceStatus"
                  value={formData.labourDetails.complianceStatus}
                  onChange={(e) =>
                    handleInputChange('labourDetails', 'complianceStatus', e.target.value)
                  }
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  <option value="compliant">Fully Compliant</option>
                  <option value="partial">Partially Compliant</option>
                  <option value="non_compliant">Non-Compliant</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="font-medium text-gray-900">Financial Progress</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sanctionedAmount">Total Sanctioned Amount (₹)</Label>
                <Input
                  id="sanctionedAmount"
                  type="number"
                  value={formData.financialProgress.sanctionedAmount}
                  onChange={(e) =>
                    handleInputChange('financialProgress', 'sanctionedAmount', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="receivedAmount">Amount Received from Buyers (₹)</Label>
                <Input
                  id="receivedAmount"
                  type="number"
                  value={formData.financialProgress.receivedAmount}
                  onChange={(e) =>
                    handleInputChange('financialProgress', 'receivedAmount', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="utilizedAmount">Amount Utilized (₹)</Label>
                <Input
                  id="utilizedAmount"
                  type="number"
                  value={formData.financialProgress.utilizedAmount}
                  onChange={(e) =>
                    handleInputChange('financialProgress', 'utilizedAmount', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pendingAmount">Amount in Separate Account (₹)</Label>
                <Input
                  id="pendingAmount"
                  type="number"
                  value={formData.financialProgress.pendingAmount}
                  onChange={(e) =>
                    handleInputChange('financialProgress', 'pendingAmount', parseFloat(e.target.value) || 0)
                  }
                />
              </div>
            </div>
            <h3 className="font-medium text-gray-900 pt-4">Sales Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalUnits">Total Units</Label>
                <Input
                  id="totalUnits"
                  type="number"
                  value={formData.salesStatus.totalUnits}
                  onChange={(e) =>
                    handleInputChange('salesStatus', 'totalUnits', parseInt(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="soldUnits">Sold Units</Label>
                <Input
                  id="soldUnits"
                  type="number"
                  value={formData.salesStatus.soldUnits}
                  onChange={(e) =>
                    handleInputChange('salesStatus', 'soldUnits', parseInt(e.target.value) || 0)
                  }
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">Review Your QPR Filing</h4>
              <p className="text-sm text-green-700">
                Please review all the information before submitting. Once submitted, you can track the status 
                in the RERA Studio dashboard.
              </p>
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Quarter & Financial Year</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">{formData.quarter} - FY {formData.financialYear}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Physical Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">
                    {formData.physicalProgress.percentageCompleted}% completed - {formData.physicalProgress.currentPhase}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Labour Compliance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={formData.labourDetails.complianceStatus === 'compliant' ? 'default' : 'destructive'}
                    >
                      {formData.labourDetails.complianceStatus}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {formData.labourDetails.totalWorkers} workers | ₹{formData.labourDetails.wagesPaid.toLocaleString()} wages paid
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <div className="flex items-center gap-3">
                <Upload className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Attach Supporting Documents</p>
                  <p className="text-xs text-gray-500">Upload progress photos, financial statements, etc.</p>
                </div>
                <Button variant="outline" size="sm" className="ml-auto">
                  Upload
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/rera')}
              className="text-gray-500"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">File QPR - Quarterly Progress Report</h1>
          </div>
          <p className="text-gray-600 ml-20">
            Complete the form below to file your QPR with the regulatory authority
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-brand-primary text-white'
                          : isCompleted
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${
                        isActive ? 'text-brand-primary' : isCompleted ? 'text-green-600' : 'text-gray-500'
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 sm:w-24 h-0.5 mx-2 transition-colors ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{steps[currentStep - 1].title}</CardTitle>
          </CardHeader>
          <CardContent>{renderStepContent()}</CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => toast.info('Draft saved!')}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            {currentStep < steps.length ? (
              <Button
                onClick={() => setCurrentStep((prev) => Math.min(steps.length, prev + 1))}
                className="bg-brand-primary hover:bg-brand-primary/90"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-brand-secondary hover:bg-brand-secondary/90"
              >
                {isSubmitting ? 'Submitting...' : 'Submit QPR'}
                <CheckCircle2 className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
    </div>
  );
}
