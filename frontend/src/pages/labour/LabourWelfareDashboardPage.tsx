import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Building2, 
  Heart, 
  CheckCircle, 
  FileText,
  IndianRupee,
  Users,
  Clock,
  Shield,
  Briefcase,
  Bell,
  Download,
  Plus,
  ChevronRight,
  Calendar
} from 'lucide-react';
import { labourWelfareApi } from '@/api/labourWelfare.api';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { 
  PFCompliance, 
  ESICompliance, 
  WageCompliance, 
  ContractLabourLicense,
  LabourWelfareAlert 
} from '@/types/labourWelfare';

// Status Badge Components
const PFStatusBadge: React.FC<{ status: PFCompliance['status'] }> = ({ status }) => {
  const styles = {
    filed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800',
    partial: 'bg-orange-100 text-orange-800',
  };
  return <Badge className={styles[status]}>{status.replace('_', ' ').toUpperCase()}</Badge>;
};

const ESIStatusBadge: React.FC<{ status: ESICompliance['status'] }> = ({ status }) => {
  const styles = {
    filed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800',
    partial: 'bg-orange-100 text-orange-800',
  };
  return <Badge className={styles[status]}>{status.replace('_', ' ').toUpperCase()}</Badge>;
};

const LicenseStatusBadge: React.FC<{ status: ContractLabourLicense['renewalStatus'] }> = ({ status }) => {
  const styles = {
    valid: 'bg-green-100 text-green-800',
    expiring_soon: 'bg-orange-100 text-orange-800',
    expired: 'bg-red-100 text-red-800',
    pending_renewal: 'bg-yellow-100 text-yellow-800',
  };
  return <Badge className={styles[status]}>{status.replace('_', ' ').toUpperCase()}</Badge>;
};

const WageComplianceBadge: React.FC<{ status: WageCompliance['complianceStatus'] }> = ({ status }) => {
  const styles = {
    compliant: 'bg-green-100 text-green-800',
    non_compliant: 'bg-red-100 text-red-800',
    partial: 'bg-yellow-100 text-yellow-800',
  };
  return <Badge className={styles[status]}>{status.replace('_', ' ').toUpperCase()}</Badge>;
};

const AlertSeverityBadge: React.FC<{ severity: LabourWelfareAlert['severity'] }> = ({ severity }) => {
  const styles = {
    critical: 'bg-red-100 text-red-800',
    warning: 'bg-orange-100 text-orange-800',
    info: 'bg-blue-100 text-blue-800',
  };
  return <Badge className={styles[severity]}>{severity.toUpperCase()}</Badge>;
};

// Main Dashboard Component
export const LabourWelfareDashboardPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProject, setSelectedProject] = useState<string>('1');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-02');

  // Fetch data
  const { data: dashboard } = useQuery({
    queryKey: ['labour-dashboard'],
    queryFn: () => labourWelfareApi.summary.getDashboard().then(res => res.data.data),
  });

  const { data: summary } = useQuery({
    queryKey: ['labour-summary', selectedProject, selectedMonth],
    queryFn: () => labourWelfareApi.summary.getSummary(selectedProject, selectedMonth).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  const { data: pfRecords } = useQuery({
    queryKey: ['pf-compliance', selectedProject],
    queryFn: () => labourWelfareApi.pf.getAll(selectedProject).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  const { data: esiRecords } = useQuery({
    queryKey: ['esi-compliance', selectedProject],
    queryFn: () => labourWelfareApi.esi.getAll(selectedProject).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  const { data: wageRecords } = useQuery({
    queryKey: ['wage-compliance', selectedProject],
    queryFn: () => labourWelfareApi.wages.getAll(selectedProject).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  const { data: licenses } = useQuery({
    queryKey: ['labour-licenses', selectedProject],
    queryFn: () => labourWelfareApi.licenses.getAll(selectedProject).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  const { data: alerts } = useQuery({
    queryKey: ['labour-alerts', selectedProject],
    queryFn: () => labourWelfareApi.alerts.getAll(selectedProject).then(res => res.data.data),
    enabled: !!selectedProject,
  });

  // Mutations
  const markAlertRead = useMutation({
    mutationFn: (id: string) => labourWelfareApi.alerts.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labour-alerts'] });
      toast({ title: 'Success', description: 'Alert marked as read' });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getDaysRemaining = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diff = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Labour Welfare Compliance</h1>
          <p className="text-slate-600 mt-1">
            PF, ESI, Wages & Labour Law Compliance Dashboard
          </p>
        </div>
        <div className="flex gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select Project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Green Valley Residences</SelectItem>
              <SelectItem value="2">Sunrise Heights</SelectItem>
              <SelectItem value="3">Metro Business Park</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2026-01">January 2026</SelectItem>
              <SelectItem value="2026-02">February 2026</SelectItem>
              <SelectItem value="2025-12">December 2025</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">PF Contribution</p>
                <p className="text-2xl font-bold">{formatCurrency(dashboard?.totalPFContributions || 0)}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {summary?.pf.status === 'filed' ? '✓ Filed' : '⚠ Pending'}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">ESI Contribution</p>
                <p className="text-2xl font-bold">{formatCurrency(dashboard?.totalESIContributions || 0)}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {summary?.esi.status === 'filed' ? '✓ Filed' : '⚠ Pending'}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Heart className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Workers</p>
                <p className="text-2xl font-bold">{dashboard?.totalWorkers || 0}</p>
                <p className="text-xs text-green-600 mt-1">
                  PF: {summary?.pf.memberCount || 0} | ESI: {summary?.esi.employeeCount || 0}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Compliance Rate</p>
                <p className="text-2xl font-bold">{dashboard?.complianceRate || 0}%</p>
                <Progress value={dashboard?.complianceRate || 0} className="mt-2 h-2" />
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Shield className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pf">PF Compliance</TabsTrigger>
          <TabsTrigger value="esi">ESI Compliance</TabsTrigger>
          <TabsTrigger value="wages">Wage Compliance</TabsTrigger>
          <TabsTrigger value="licenses">Licenses</TabsTrigger>
          <TabsTrigger value="alerts">Alerts ({alerts?.filter(a => !a.isRead).length || 0})</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Pending Filings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Pending Filings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* PF Status */}
                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold">PF Filing - {selectedMonth}</p>
                      <p className="text-sm text-slate-500">Due: {summary?.pf.filingDeadline}</p>
                    </div>
                    <PFStatusBadge status={summary?.pf.status || 'pending'} />
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {summary?.pf.memberCount} members
                    </span>
                    <span className="flex items-center gap-1">
                      <IndianRupee className="h-4 w-4" />
                      {formatCurrency(summary?.pf.totalContribution || 0)}
                    </span>
                    {summary?.pf.daysRemaining && summary.pf.daysRemaining <= 7 && (
                      <Badge variant="outline" className="text-orange-600 border-orange-300">
                        {summary.pf.daysRemaining} days left
                      </Badge>
                    )}
                  </div>
                </div>

                {/* ESI Status */}
                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold">ESI Filing - {selectedMonth}</p>
                      <p className="text-sm text-slate-500">Due: {summary?.esi.filingDeadline}</p>
                    </div>
                    <ESIStatusBadge status={summary?.esi.status || 'pending'} />
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {summary?.esi.employeeCount} employees
                    </span>
                    <span className="flex items-center gap-1">
                      <IndianRupee className="h-4 w-4" />
                      {formatCurrency(summary?.esi.totalContribution || 0)}
                    </span>
                    {summary?.esi.daysRemaining && summary.esi.daysRemaining <= 7 && (
                      <Badge variant="outline" className="text-orange-600 border-orange-300">
                        {summary.esi.daysRemaining} days left
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* License Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Contract Labour Licenses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-green-600">{summary?.licenses.valid}</p>
                    <p className="text-sm text-slate-600">Valid</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-orange-600">{summary?.licenses.expiringSoon}</p>
                    <p className="text-sm text-slate-600">Expiring</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-red-600">{summary?.licenses.expired}</p>
                    <p className="text-sm text-slate-600">Expired</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600">{summary?.licenses.total}</p>
                    <p className="text-sm text-slate-600">Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Recent Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px]">
                  <div className="space-y-3">
                    {alerts?.slice(0, 5).map((alert) => (
                      <div 
                        key={alert.id} 
                        className={`p-3 rounded-lg border ${alert.isRead ? 'bg-slate-50' : 'bg-white'} ${alert.severity === 'critical' ? 'border-red-200' : 'border-slate-200'}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm">{alert.title}</p>
                            <p className="text-xs text-slate-500">{alert.description}</p>
                          </div>
                          {!alert.isRead && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => markAlertRead.mutate(alert.id)}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <AlertSeverityBadge severity={alert.severity} />
                          <span className="text-xs text-slate-500">{alert.daysRemaining} days left</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PF Compliance Tab */}
        <TabsContent value="pf">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>PF Compliance Records</CardTitle>
                <CardDescription>EPFO filings and contribution tracking</CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Filing
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Month</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Members</th>
                      <th className="text-right p-3">Wages</th>
                      <th className="text-right p-3">Total Contribution</th>
                      <th className="text-left p-3">Filing Date</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pfRecords?.map((record) => (
                      <tr key={record.id} className="border-b">
                        <td className="p-3 font-medium">{record.month}</td>
                        <td className="p-3"><PFStatusBadge status={record.status} /></td>
                        <td className="p-3 text-right">{record.ecrDetails.totalMembers}</td>
                        <td className="p-3 text-right">{formatCurrency(record.ecrDetails.wages)}</td>
                        <td className="p-3 text-right font-semibold">
                          {formatCurrency(record.contributions.total)}
                        </td>
                        <td className="p-3">
                          {record.filingDate ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              {record.filingDate}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-orange-600">
                              <Clock className="h-4 w-4" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <FileText className="h-4 w-4" />
                            </Button>
                            {record.challanDetails.documentUrl && (
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ESI Compliance Tab */}
        <TabsContent value="esi">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>ESI Compliance Records</CardTitle>
                <CardDescription>ESI Corporation filings and IP tracking</CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Filing
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Month</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Employees</th>
                      <th className="text-right p-3">Wages</th>
                      <th className="text-right p-3">Total Contribution</th>
                      <th className="text-left p-3">Filing Date</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {esiRecords?.map((record) => (
                      <tr key={record.id} className="border-b">
                        <td className="p-3 font-medium">{record.month}</td>
                        <td className="p-3"><ESIStatusBadge status={record.status} /></td>
                        <td className="p-3 text-right">{record.contributions.employeeCount}</td>
                        <td className="p-3 text-right">{formatCurrency(record.contributions.totalWages)}</td>
                        <td className="p-3 text-right font-semibold">
                          {formatCurrency(record.contributions.totalContribution)}
                        </td>
                        <td className="p-3">
                          {record.filingDate ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              {record.filingDate}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-orange-600">
                              <Clock className="h-4 w-4" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <FileText className="h-4 w-4" />
                            </Button>
                            {record.challanDetails.documentUrl && (
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wages Tab */}
        <TabsContent value="wages">
          <Card>
            <CardHeader>
              <CardTitle>Minimum Wage Compliance</CardTitle>
              <CardDescription>State-wise minimum wage compliance tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Category</th>
                      <th className="text-left p-3">State/Zone</th>
                      <th className="text-right p-3">Min Wage</th>
                      <th className="text-right p-3">Actual Wage</th>
                      <th className="text-right p-3">Variance</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Workers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {wageRecords?.map((record) => (
                      <tr key={record.id} className="border-b">
                        <td className="p-3 font-medium capitalize">{record.category.replace('_', ' ')}</td>
                        <td className="p-3">{record.state} ({record.zone})</td>
                        <td className="p-3 text-right">{formatCurrency(record.minimumWage)}</td>
                        <td className="p-3 text-right">{formatCurrency(record.actualWage)}</td>
                        <td className="p-3 text-right">
                          <span className={record.varianceAmount >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {record.varianceAmount > 0 ? '+' : ''}
                            {record.variancePercent}%
                          </span>
                        </td>
                        <td className="p-3"><WageComplianceBadge status={record.complianceStatus} /></td>
                        <td className="p-3 text-right">{record.workersAffected}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Licenses Tab */}
        <TabsContent value="licenses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Contract Labour Licenses</CardTitle>
                <CardDescription>CLRA license tracking and renewals</CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add License
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">License No</th>
                      <th className="text-left p-3">Contractor</th>
                      <th className="text-left p-3">Nature of Work</th>
                      <th className="text-right p-3">Workers</th>
                      <th className="text-left p-3">Expiry</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {licenses?.map((license) => (
                      <tr key={license.id} className="border-b">
                        <td className="p-3 font-medium">{license.licenseNumber}</td>
                        <td className="p-3">{license.contractorName}</td>
                        <td className="p-3 text-sm">{license.natureOfWork}</td>
                        <td className="p-3 text-right">
                          {license.currentWorkers} / {license.maxWorkersAllowed}
                        </td>
                        <td className="p-3">
                          <span className={getDaysRemaining(license.expiryDate) <= 30 ? 'text-red-600 font-medium' : ''}>
                            {license.expiryDate}
                          </span>
                        </td>
                        <td className="p-3"><LicenseStatusBadge status={license.renewalStatus} /></td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <FileText className="h-4 w-4" />
                            </Button>
                            {license.renewalStatus === 'expiring_soon' && (
                              <Button variant="outline" size="sm" className="text-orange-600">
                                Renew
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Compliance Alerts</CardTitle>
                <CardDescription>Important notifications and deadlines</CardDescription>
              </div>
              <Button variant="outline">
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark All Read
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts?.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-4 rounded-lg border ${alert.isRead ? 'bg-slate-50' : 'bg-white'} ${alert.severity === 'critical' ? 'border-red-200' : 'border-slate-200'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertSeverityBadge severity={alert.severity} />
                          <span className="text-xs text-slate-500">
                            {new Date(alert.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p className="font-semibold">{alert.title}</p>
                        <p className="text-sm text-slate-600">{alert.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="flex items-center gap-1 text-sm text-slate-500">
                            <Calendar className="h-4 w-4" />
                            Deadline: {alert.deadline}
                          </span>
                          <span className={`text-sm ${alert.daysRemaining <= 3 ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                            {alert.daysRemaining} days remaining
                          </span>
                        </div>
                        {alert.actionRequired && (
                          <p className="text-sm text-slate-600 mt-1">
                            <span className="font-medium">Action:</span> {alert.actionRequired}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {!alert.isRead && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => markAlertRead.mutate(alert.id)}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {alert.actionUrl && (
                          <Button variant="ghost" size="sm">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LabourWelfareDashboardPage;
