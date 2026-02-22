import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { wagesApi } from '@/api';
import { format } from 'date-fns';
import {
  Calculator,
  Download,
  AlertTriangle,
  CheckCircle,
  FileText,
  TrendingUp,
  Users,
  IndianRupee,
} from 'lucide-react';
import { toast } from 'sonner';

interface WageCalculation {
  workerId: string;
  workerName: string;
  category: string;
  daysWorked: number;
  basicWage: number;
  da: number;
  hra: number;
  overtime: number;
  grossWage: number;
  pfDeduction: number;
  esiDeduction: number;
  ptDeduction: number;
  otherDeductions: number;
  netWage: number;
  minimumWageValid: boolean;
}

const mockCalculations: WageCalculation[] = [
  {
    workerId: 'w1',
    workerName: 'Rajesh Kumar',
    category: 'Skilled',
    daysWorked: 26,
    basicWage: 15000,
    da: 3000,
    hra: 2000,
    overtime: 2500,
    grossWage: 22500,
    pfDeduction: 1800,
    esiDeduction: 169,
    ptDeduction: 200,
    otherDeductions: 0,
    netWage: 20331,
    minimumWageValid: true,
  },
  {
    workerId: 'w2',
    workerName: 'Suresh Singh',
    category: 'Semi-Skilled',
    daysWorked: 24,
    basicWage: 12000,
    da: 2400,
    hra: 1600,
    overtime: 1500,
    grossWage: 17500,
    pfDeduction: 1440,
    esiDeduction: 131,
    ptDeduction: 175,
    otherDeductions: 500,
    netWage: 15254,
    minimumWageValid: true,
  },
  {
    workerId: 'w3',
    workerName: 'Amit Patel',
    category: 'Unskilled',
    daysWorked: 20,
    basicWage: 8000,
    da: 1600,
    hra: 1000,
    overtime: 800,
    grossWage: 11400,
    pfDeduction: 960,
    esiDeduction: 86,
    ptDeduction: 0,
    otherDeductions: 0,
    netWage: 10354,
    minimumWageValid: false,
  },
];

export function WageCalculationPage() {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedProject, setSelectedProject] = useState('all');
  const [isCalculating, setIsCalculating] = useState(false);

  const { data: wageData, isLoading } = useQuery({
    queryKey: ['wage-calculations', selectedMonth, selectedProject],
    queryFn: async () => {
      // For now return mock data
      return mockCalculations;
    },
  });

  const calculations = wageData || [];

  const totals = useMemo(() => {
    return calculations.reduce(
      (acc, calc) => ({
        totalWorkers: acc.totalWorkers + 1,
        totalGross: acc.totalGross + calc.grossWage,
        totalPF: acc.totalPF + calc.pfDeduction,
        totalESI: acc.totalESI + calc.esiDeduction,
        totalPT: acc.totalPT + calc.ptDeduction,
        totalNet: acc.totalNet + calc.netWage,
        violations: acc.violations + (calc.minimumWageValid ? 0 : 1),
      }),
      {
        totalWorkers: 0,
        totalGross: 0,
        totalPF: 0,
        totalESI: 0,
        totalPT: 0,
        totalNet: 0,
        violations: 0,
      }
    );
  }, [calculations]);

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const [year, month] = selectedMonth.split('-');
      await wagesApi.calculateWages(
        selectedProject === 'all' ? 'proj-1' : selectedProject,
        `${year}-${month}`
      );
      toast.success('Wage calculation completed successfully');
    } catch (error) {
      toast.error('Failed to calculate wages');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleExport = () => {
    toast.success('Wage register exported');
  };

  const handleGenerateFormV = () => {
    toast.success('Form V generated for download');
  };

  return (
    <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Wage Calculation</h1>
            <p className="text-slate-500 mt-1">
              Monthly wage processing with statutory deductions
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export Register
            </Button>
            <Button onClick={handleCalculate} disabled={isCalculating}>
              <Calculator className="w-4 h-4 mr-2" />
              {isCalculating ? 'Calculating...' : 'Calculate Wages'}
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Workers</p>
                  <p className="text-2xl font-bold">{totals.totalWorkers}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Gross Wages</p>
                  <p className="text-2xl font-bold">
                    ₹{totals.totalGross.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Deductions</p>
                  <p className="text-2xl font-bold">
                    ₹{(totals.totalPF + totals.totalESI + totals.totalPT).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg">
                  <IndianRupee className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Net Payable</p>
                  <p className="text-2xl font-bold">
                    ₹{totals.totalNet.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="space-y-2">
                <Label htmlFor="month">Month</Label>
                <Input
                  id="month"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-48"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger className="w-64" id="project">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Projects</SelectItem>
                    <SelectItem value="proj-1">Sunshine Residency</SelectItem>
                    <SelectItem value="proj-2">Green Valley Complex</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={handleGenerateFormV}>
                <FileText className="w-4 h-4 mr-2" />
                Generate Form V
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Violations Alert */}
        {totals.violations > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">
                Minimum Wage Violations Detected
              </p>
              <p className="text-sm text-red-600">
                {totals.violations} worker(s) have wages below minimum wage requirements.
              </p>
            </div>
          </div>
        )}

        {/* Wage Calculation Table */}
        <Card>
          <CardHeader>
            <CardTitle>Wage Calculations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Worker</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Days</TableHead>
                    <TableHead className="text-right">Basic</TableHead>
                    <TableHead className="text-right">DA</TableHead>
                    <TableHead className="text-right">HRA</TableHead>
                    <TableHead className="text-right">OT</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">PF</TableHead>
                    <TableHead className="text-right">ESI</TableHead>
                    <TableHead className="text-right">PT</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={13} className="text-center py-8">
                        Loading wage calculations...
                      </TableCell>
                    </TableRow>
                  ) : calculations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={13} className="text-center py-8 text-slate-500">
                        No wage calculations found for the selected period.
                      </TableCell>
                    </TableRow>
                  ) : (
                    calculations.map((calc: WageCalculation) => (
                      <TableRow key={calc.workerId}>
                        <TableCell className="font-medium">{calc.workerName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{calc.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{calc.daysWorked}</TableCell>
                        <TableCell className="text-right">
                          ₹{calc.basicWage.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          ₹{calc.da.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          ₹{calc.hra.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          ₹{calc.overtime.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ₹{calc.grossWage.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          -₹{calc.pfDeduction.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          -₹{calc.esiDeduction.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          -₹{calc.ptDeduction.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-bold text-emerald-600">
                          ₹{calc.netWage.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {calc.minimumWageValid ? (
                            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Compliant
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Violation
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Deduction Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">PF Contribution</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{totals.totalPF.toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-1">12% of basic wages</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">ESI Contribution</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{totals.totalESI.toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-1">0.75% of gross wages</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Professional Tax</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{totals.totalPT.toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-1">As per Maharashtra slabs</p>
            </CardContent>
          </Card>
        </div>
    </div>
  );
}
