import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  FileText,
  Search,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';

interface QPRFiling {
  id: string;
  projectName: string;
  reraNumber: string;
  quarter: string;
  year: number;
  dueDate: string;
  submittedDate: string | null;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'overdue';
  completionPercentage: number;
}

const qprFilings: QPRFiling[] = [
  {
    id: '1',
    projectName: 'Sunrise Residency Phase 1',
    reraNumber: 'P52100012345',
    quarter: 'Q4',
    year: 2025,
    dueDate: '2026-01-15',
    submittedDate: '2026-01-10',
    status: 'approved',
    completionPercentage: 100,
  },
  {
    id: '2',
    projectName: 'Green Valley Apartments',
    reraNumber: 'P52100023456',
    quarter: 'Q4',
    year: 2025,
    dueDate: '2026-01-15',
    submittedDate: '2026-01-12',
    status: 'submitted',
    completionPercentage: 100,
  },
  {
    id: '3',
    projectName: 'Metro Heights Commercial',
    reraNumber: 'P52100034567',
    quarter: 'Q1',
    year: 2026,
    dueDate: '2026-04-15',
    submittedDate: null,
    status: 'draft',
    completionPercentage: 65,
  },
  {
    id: '4',
    projectName: 'Tech Park Tower B',
    reraNumber: 'P52100056789',
    quarter: 'Q1',
    year: 2026,
    dueDate: '2026-04-15',
    submittedDate: null,
    status: 'overdue',
    completionPercentage: 30,
  },
  {
    id: '5',
    projectName: 'Garden City Phase 2',
    reraNumber: 'P52100067890',
    quarter: 'Q4',
    year: 2025,
    dueDate: '2026-01-15',
    submittedDate: '2026-01-08',
    status: 'rejected',
    completionPercentage: 100,
  },
];

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  draft: {
    label: 'Draft',
    color: 'bg-slate-100 text-slate-800',
    icon: <Clock className="w-4 h-4" />,
  },
  submitted: {
    label: 'Submitted',
    color: 'bg-blue-100 text-blue-800',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  approved: {
    label: 'Approved',
    color: 'bg-green-100 text-green-800',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800',
    icon: <AlertCircle className="w-4 h-4" />,
  },
  overdue: {
    label: 'Overdue',
    color: 'bg-amber-100 text-amber-800',
    icon: <AlertCircle className="w-4 h-4" />,
  },
};

export function QPRFilingsPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredFilings = qprFilings.filter((filing) => {
    const matchesSearch =
      filing.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      filing.reraNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || filing.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const draftCount = qprFilings.filter((f) => f.status === 'draft').length;
  const submittedCount = qprFilings.filter((f) => f.status === 'submitted').length;
  const approvedCount = qprFilings.filter((f) => f.status === 'approved').length;
  const overdueCount = qprFilings.filter((f) => f.status === 'overdue').length;

  const handleContinueFiling = (projectId: string) => {
    navigate(`/rera/projects/${projectId}/qpr`);
  };

  const handleDownloadTemplate = () => {
    toast.success('QPR template downloaded');
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6" />
            QPR Filings
          </h1>
          <p className="text-slate-500 mt-1">
            Manage and track Quarterly Progress Report filings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadTemplate}>
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Draft</p>
                <p className="text-2xl font-bold">{draftCount}</p>
              </div>
              <div className="p-2 bg-slate-100 rounded-lg">
                <Clock className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Submitted</p>
                <p className="text-2xl font-bold">{submittedCount}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Approved</p>
                <p className="text-2xl font-bold">{approvedCount}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by project name or RERA number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* QPR Filings Table */}
      <Card>
        <CardHeader>
          <CardTitle>QPR Filings List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Details</TableHead>
                <TableHead>Quarter</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFilings.map((filing) => {
                const daysUntilDue = getDaysUntilDue(filing.dueDate);
                return (
                  <TableRow key={filing.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium text-slate-900">{filing.projectName}</p>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Building2 className="w-3 h-3" />
                          {filing.reraNumber}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="font-medium text-slate-900">
                          {filing.quarter} {filing.year}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-slate-900">{formatDate(filing.dueDate)}</p>
                        {filing.status !== 'approved' && filing.status !== 'submitted' && (
                          <p className={`text-xs ${daysUntilDue < 0 ? 'text-red-600' : daysUntilDue <= 7 ? 'text-amber-600' : 'text-slate-500'}`}>
                            {daysUntilDue < 0
                              ? `${Math.abs(daysUntilDue)} days overdue`
                              : `${daysUntilDue} days remaining`}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {formatDate(filing.submittedDate)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 w-24">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600">{filing.completionPercentage}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              filing.completionPercentage === 100
                                ? 'bg-green-500'
                                : filing.completionPercentage >= 50
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${filing.completionPercentage}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusConfig[filing.status].color}>
                        <span className="flex items-center gap-1">
                          {statusConfig[filing.status].icon}
                          {statusConfig[filing.status].label}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        onClick={() => handleContinueFiling(filing.id)}
                        variant={filing.status === 'draft' ? 'default' : 'outline'}
                      >
                        {filing.status === 'draft'
                          ? 'Continue Filing'
                          : filing.status === 'rejected'
                          ? 'Resubmit'
                          : 'View Details'}
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">About QPR Filings</h4>
              <p className="text-sm text-blue-700 mt-1">
                Quarterly Progress Reports (QPR) must be filed within 15 days of the quarter end.
                Late filings may attract penalties as per RERA regulations. Ensure all project
                progress details, financial information, and compliance documents are accurately
                updated before submission.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
