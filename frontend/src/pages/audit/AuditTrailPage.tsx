import { useState } from 'react';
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
  ClipboardCheck,
  Search,
  Filter,
  Download,
  User,
  FileText,
  Shield,
  Wallet,
  Users,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  ipAddress: string;
}

const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    timestamp: '2026-02-21T10:30:00Z',
    user: 'Rajesh Kumar',
    userRole: 'Compliance Officer',
    action: 'CREATE',
    entityType: 'Worker',
    entityId: 'WRK-2026-001',
    details: 'Created new worker record for Amit Sharma',
    ipAddress: '192.168.1.45',
  },
  {
    id: '2',
    timestamp: '2026-02-21T09:15:00Z',
    user: 'Priya Patel',
    userRole: 'Project Manager',
    action: 'UPDATE',
    entityType: 'Attendance',
    entityId: 'ATT-2026-002',
    details: 'Updated attendance for 15 workers on Site A',
    ipAddress: '192.168.1.32',
  },
  {
    id: '3',
    timestamp: '2026-02-21T08:45:00Z',
    user: 'Suresh Verma',
    userRole: 'Finance Manager',
    action: 'APPROVE',
    entityType: 'Payment',
    entityId: 'PAY-2026-045',
    details: 'Approved wage payment of ₹2,45,000 for Week 7',
    ipAddress: '192.168.1.28',
  },
  {
    id: '4',
    timestamp: '2026-02-20T16:20:00Z',
    user: 'Anita Desai',
    userRole: 'Compliance Officer',
    action: 'SUBMIT',
    entityType: 'QPR',
    entityId: 'QPR-2026-Q1',
    details: 'Submitted Quarterly Progress Report for Project Sunrise',
    ipAddress: '192.168.1.51',
  },
  {
    id: '5',
    timestamp: '2026-02-20T14:10:00Z',
    user: 'Vikram Rao',
    userRole: 'Site Engineer',
    action: 'CREATE',
    entityType: 'Incident',
    entityId: 'INC-2026-012',
    details: 'Reported safety incident - Minor equipment malfunction',
    ipAddress: '192.168.1.19',
  },
  {
    id: '6',
    timestamp: '2026-02-20T11:30:00Z',
    user: 'Meera Iyer',
    userRole: 'Company Admin',
    action: 'DELETE',
    entityType: 'Document',
    entityId: 'DOC-2026-078',
    details: 'Deleted outdated contractor agreement',
    ipAddress: '192.168.1.10',
  },
  {
    id: '7',
    timestamp: '2026-02-19T17:45:00Z',
    user: 'Rajesh Kumar',
    userRole: 'Compliance Officer',
    action: 'UPDATE',
    entityType: 'Worker',
    entityId: 'WRK-2026-015',
    details: 'Updated bank account details for worker',
    ipAddress: '192.168.1.45',
  },
  {
    id: '8',
    timestamp: '2026-02-19T15:20:00Z',
    user: 'Priya Patel',
    userRole: 'Project Manager',
    action: 'VIEW',
    entityType: 'Financial Report',
    entityId: 'FIN-2026-012',
    details: 'Viewed monthly financial summary',
    ipAddress: '192.168.1.32',
  },
];

const actionColors: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
  APPROVE: 'bg-emerald-100 text-emerald-800',
  SUBMIT: 'bg-purple-100 text-purple-800',
  VIEW: 'bg-gray-100 text-gray-800',
};

const entityIcons: Record<string, React.ReactNode> = {
  Worker: <Users className="w-4 h-4" />,
  Attendance: <Calendar className="w-4 h-4" />,
  Payment: <Wallet className="w-4 h-4" />,
  QPR: <FileText className="w-4 h-4" />,
  Incident: <Shield className="w-4 h-4" />,
  Document: <FileText className="w-4 h-4" />,
  'Financial Report': <Wallet className="w-4 h-4" />,
};

export function AuditTrailPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');

  const filteredLogs = mockAuditLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesEntity = entityFilter === 'all' || log.entityType === entityFilter;
    return matchesSearch && matchesAction && matchesEntity;
  });

  const handleExport = () => {
    toast.success('Audit log exported successfully');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6" />
            Audit Trail
          </h1>
          <p className="text-slate-500 mt-1">
            Track and monitor all system activities and changes
          </p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export Log
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Activities</p>
                <p className="text-2xl font-bold">1,247</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Today's Actions</p>
                <p className="text-2xl font-bold">28</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Users</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <User className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Security Events</p>
                <p className="text-2xl font-bold">3</p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <Shield className="w-5 h-5 text-amber-600" />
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
                  placeholder="Search by user, details, or entity ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Action Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="CREATE">Create</SelectItem>
                <SelectItem value="UPDATE">Update</SelectItem>
                <SelectItem value="DELETE">Delete</SelectItem>
                <SelectItem value="APPROVE">Approve</SelectItem>
                <SelectItem value="SUBMIT">Submit</SelectItem>
                <SelectItem value="VIEW">View</SelectItem>
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Entity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                <SelectItem value="Worker">Worker</SelectItem>
                <SelectItem value="Attendance">Attendance</SelectItem>
                <SelectItem value="Payment">Payment</SelectItem>
                <SelectItem value="QPR">QPR</SelectItem>
                <SelectItem value="Incident">Incident</SelectItem>
                <SelectItem value="Document">Document</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-slate-600">
                    {formatDate(log.timestamp)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-slate-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{log.user}</p>
                        <p className="text-xs text-slate-500">{log.userRole}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={actionColors[log.action] || 'bg-gray-100'}>
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {entityIcons[log.entityType] || <FileText className="w-4 h-4" />}
                      <div>
                        <p className="font-medium text-slate-900">{log.entityType}</p>
                        <p className="text-xs text-slate-500">{log.entityId}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[300px] truncate text-slate-600">
                    {log.details}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">
                    {log.ipAddress}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
