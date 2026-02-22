import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Users,
  HardHat,
  Activity,
  FileWarning,
} from 'lucide-react';

interface SafetyMetric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

const safetyMetrics: SafetyMetric[] = [
  { label: 'Safety Score', value: '94%', change: 2.5, trend: 'up' },
  { label: 'Days Without Incident', value: '127', change: 12, trend: 'up' },
  { label: 'Open Incidents', value: '3', change: -2, trend: 'down' },
  { label: 'PPE Compliance', value: '98%', change: 1.2, trend: 'up' },
];

const recentIncidents = [
  {
    id: 1,
    type: 'Minor Cut',
    location: 'Tower A - 3rd Floor',
    worker: 'Rajesh Kumar',
    date: '2024-01-15',
    status: 'resolved',
    severity: 'low',
  },
  {
    id: 2,
    type: 'Slip & Fall',
    location: 'Basement Parking',
    worker: 'Suresh Singh',
    date: '2024-01-14',
    status: 'investigating',
    severity: 'medium',
  },
  {
    id: 3,
    type: 'Equipment Malfunction',
    location: 'Material Lift',
    worker: 'N/A',
    date: '2024-01-12',
    status: 'open',
    severity: 'high',
  },
];

const upcomingAudits = [
  { type: 'Weekly Safety Inspection', date: '2024-01-20', status: 'scheduled' },
  { type: 'Fire Safety Audit', date: '2024-01-25', status: 'pending' },
  { type: 'Equipment Certification', date: '2024-01-28', status: 'scheduled' },
];

export function SafetyDashboardPage() {
  const [selectedProject, setSelectedProject] = useState('all');

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-amber-100 text-amber-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved':
        return (
          <Badge className="bg-emerald-100 text-emerald-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Resolved
          </Badge>
        );
      case 'investigating':
        return (
          <Badge className="bg-amber-100 text-amber-800">
            <Activity className="w-3 h-3 mr-1" />
            Investigating
          </Badge>
        );
      case 'open':
        return (
          <Badge variant="destructive">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Open
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Safety Dashboard</h1>
            <p className="text-slate-500 mt-1">
              Monitor safety metrics and incidents across all projects
            </p>
          </div>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              <SelectItem value="proj-1">Sunshine Residency</SelectItem>
              <SelectItem value="proj-2">Green Valley Complex</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Safety Score Card */}
        <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white/20 rounded-full">
                  <Shield className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-emerald-100">Overall Safety Score</p>
                  <p className="text-4xl font-bold">94/100</p>
                  <p className="text-sm text-emerald-100 mt-1">
                    Excellent safety performance
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold">127</p>
                <p className="text-emerald-100">Days Without LTI</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {safetyMetrics.map((metric) => (
            <Card key={metric.label}>
              <CardContent className="p-4">
                <p className="text-sm text-slate-500">{metric.label}</p>
                <div className="flex items-end justify-between mt-2">
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <span
                    className={`text-xs font-medium ${
                      metric.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {metric.change > 0 ? '+' : ''}
                    {metric.change}%
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Incidents */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileWarning className="w-5 h-5 text-red-500" />
                Recent Incidents
              </CardTitle>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="flex items-start justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{incident.type}</span>
                        <Badge className={getSeverityColor(incident.severity)}>
                          {incident.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {incident.location} • {incident.worker}
                      </p>
                      <p className="text-xs text-slate-400">{incident.date}</p>
                    </div>
                    {getStatusBadge(incident.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Audits */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <HardHat className="w-5 h-5 text-blue-500" />
                Upcoming Audits
              </CardTitle>
              <Button variant="outline" size="sm">
                Schedule Audit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingAudits.map((audit, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{audit.type}</p>
                      <p className="text-sm text-slate-500">{audit.date}</p>
                    </div>
                    <Badge
                      variant={audit.status === 'scheduled' ? 'default' : 'secondary'}
                    >
                      {audit.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Safety Compliance Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Training & Certification Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600">245</div>
                <p className="text-sm text-slate-500">Workers Trained</p>
                <p className="text-xs text-slate-400">This month</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">18</div>
                <p className="text-sm text-slate-500">Toolbox Talks</p>
                <p className="text-xs text-slate-400">Conducted this week</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-600">5</div>
                <p className="text-sm text-slate-500">Certifications Expiring</p>
                <p className="text-xs text-slate-400">Within 30 days</p>
              </div>
            </div>
          </CardContent>
        </Card>
    </div>
  );
}
