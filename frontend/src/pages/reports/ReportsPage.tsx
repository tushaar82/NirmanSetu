import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  Download,
  FileText,
  Calendar,
  Users,
  Wallet,
  HardHat,
  Shield,
  Clock,
  CheckCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

interface Report {
  id: string;
  name: string;
  category: string;
  description: string;
  lastGenerated: string | null;
  status: 'ready' | 'generating' | 'scheduled';
  format: 'pdf' | 'excel' | 'csv';
  icon: React.ReactNode;
}

const reports: Report[] = [
  {
    id: '1',
    name: 'Worker Attendance Summary',
    category: 'Labour',
    description: 'Monthly attendance report with overtime and leave details',
    lastGenerated: '2026-02-20T10:00:00Z',
    status: 'ready',
    format: 'excel',
    icon: <Users className="w-5 h-5" />,
  },
  {
    id: '2',
    name: 'Wage Disbursement Report',
    category: 'Labour',
    description: 'Weekly wage calculations with bank transfer details',
    lastGenerated: '2026-02-19T15:30:00Z',
    status: 'ready',
    format: 'pdf',
    icon: <Wallet className="w-5 h-5" />,
  },
  {
    id: '3',
    name: 'Project Financial Statement',
    category: 'Financial',
    description: 'Complete financial overview with expenses and budgets',
    lastGenerated: null,
    status: 'generating',
    format: 'pdf',
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: '4',
    name: 'Safety Incident Report',
    category: 'Safety',
    description: 'Monthly safety incidents with corrective actions',
    lastGenerated: '2026-02-01T09:00:00Z',
    status: 'scheduled',
    format: 'pdf',
    icon: <Shield className="w-5 h-5" />,
  },
  {
    id: '5',
    name: 'Contractor Performance',
    category: 'Contractors',
    description: 'Contractor ratings and work completion metrics',
    lastGenerated: '2026-02-15T14:00:00Z',
    status: 'ready',
    format: 'excel',
    icon: <HardHat className="w-5 h-5" />,
  },
  {
    id: '6',
    name: 'RERA Compliance Status',
    category: 'Compliance',
    description: 'QPR filing status and compliance metrics',
    lastGenerated: '2026-02-10T11:00:00Z',
    status: 'ready',
    format: 'pdf',
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: '7',
    name: 'Material Usage Report',
    category: 'Projects',
    description: 'Material consumption and inventory status',
    lastGenerated: null,
    status: 'ready',
    format: 'excel',
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: '8',
    name: 'Site Progress Report',
    category: 'Projects',
    description: 'Weekly construction progress with photos',
    lastGenerated: '2026-02-18T16:00:00Z',
    status: 'ready',
    format: 'pdf',
    icon: <HardHat className="w-5 h-5" />,
  },
];

const categoryColors: Record<string, string> = {
  Labour: 'bg-orange-100 text-orange-800',
  Financial: 'bg-green-100 text-green-800',
  Safety: 'bg-red-100 text-red-800',
  Contractors: 'bg-blue-100 text-blue-800',
  Compliance: 'bg-purple-100 text-purple-800',
  Projects: 'bg-cyan-100 text-cyan-800',
};

const statusIcons = {
  ready: <CheckCircle className="w-4 h-4 text-green-600" />,
  generating: <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />,
  scheduled: <Clock className="w-4 h-4 text-blue-600" />,
};

export function ReportsPage() {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  const filteredReports = reports.filter(
    (report) => categoryFilter === 'all' || report.category === categoryFilter
  );

  const categories = ['all', ...Array.from(new Set(reports.map((r) => r.category)))];

  const handleGenerate = (reportId: string) => {
    setGeneratingReport(reportId);
    setTimeout(() => {
      setGeneratingReport(null);
      toast.success('Report generated successfully');
    }, 2000);
  };

  const handleDownload = (reportName: string) => {
    toast.success(`Downloading ${reportName}...`);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Reports
          </h1>
          <p className="text-slate-500 mt-1">
            Generate and download comprehensive project reports
          </p>
        </div>
        <Button variant="outline">
          <Calendar className="w-4 h-4 mr-2" />
          Schedule Reports
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Reports</p>
                <p className="text-2xl font-bold">24</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Generated Today</p>
                <p className="text-2xl font-bold">5</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Scheduled</p>
                <p className="text-2xl font-bold">8</p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Downloads</p>
                <p className="text-2xl font-bold">156</p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Download className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-700">Filter by Category:</span>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Available Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Last Generated</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Format</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                        {report.icon}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{report.name}</p>
                        <p className="text-sm text-slate-500">{report.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={categoryColors[report.category] || 'bg-gray-100'}>
                      {report.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {formatDate(report.lastGenerated)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {statusIcons[report.status]}
                      <span className="text-sm capitalize">{report.status}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase">
                      {report.format}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {report.status === 'ready' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(report.name)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(report.name)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleGenerate(report.id)}
                        disabled={generatingReport === report.id}
                      >
                        {generatingReport === report.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          'Generate'
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Custom Report Builder Teaser */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-600 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Custom Report Builder</h3>
                <p className="text-sm text-slate-600">
                  Create personalized reports with custom filters and data fields
                </p>
              </div>
            </div>
            <Button>
              <FileText className="w-4 h-4 mr-2" />
              Create Custom Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
