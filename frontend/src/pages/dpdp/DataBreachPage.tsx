import { AlertTriangle, ShieldAlert, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function DataBreachPage() {
  const breaches = [
    { id: "BR001", date: "2024-01-15", type: "Unauthorized Access", severity: "low", status: "resolved", affectedUsers: 5 },
    { id: "BR002", date: "2024-02-20", type: "Data Leak", severity: "medium", status: "investigating", affectedUsers: 12 },
  ];

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "high":
        return <Badge variant="destructive">High</Badge>;
      case "medium":
        return <Badge className="bg-amber-100 text-amber-800">Medium</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">Low</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved":
        return <Badge className="bg-green-100 text-green-800">Resolved</Badge>;
      case "investigating":
        return <Badge className="bg-amber-100 text-amber-800">Investigating</Badge>;
      default:
        return <Badge variant="secondary">Open</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Data Breach Reports</h1>
            <p className="text-slate-600">Track and report data breaches under DPDP Act</p>
          </div>
        </div>
        <Button variant="destructive">
          <ShieldAlert className="h-4 w-4 mr-2" />
          Report Breach
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Incidents</p>
            <p className="text-2xl font-bold">{breaches.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Resolved</p>
                <p className="text-2xl font-bold text-green-700">1</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Under Investigation</p>
                <p className="text-2xl font-bold text-amber-700">1</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Breach History</CardTitle>
          <CardDescription>Data breach incidents and resolution status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Breach ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Affected Users</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {breaches.map((breach) => (
                  <TableRow key={breach.id}>
                    <TableCell className="font-medium">{breach.id}</TableCell>
                    <TableCell>{new Date(breach.date).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{breach.type}</TableCell>
                    <TableCell>{getSeverityBadge(breach.severity)}</TableCell>
                    <TableCell>{breach.affectedUsers}</TableCell>
                    <TableCell>{getStatusBadge(breach.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">View Details</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
