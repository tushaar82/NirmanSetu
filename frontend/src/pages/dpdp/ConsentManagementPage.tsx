import { CheckSquare, Users, FileCheck, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ConsentManagementPage() {
  const consents = [
    { id: 1, workerName: "Rajesh Kumar", purpose: "Aadhaar Verification", status: "granted", date: "2024-01-15" },
    { id: 2, workerName: "Suresh Patel", purpose: "Aadhaar Verification", status: "pending", date: "-" },
    { id: 3, workerName: "Amit Singh", purpose: "Bank Account Verification", status: "granted", date: "2024-02-01" },
    { id: 4, workerName: "Priya Sharma", purpose: "Medical Records", status: "withdrawn", date: "2024-01-20" },
  ];

  const grantedCount = consents.filter(c => c.status === "granted").length;
  const pendingCount = consents.filter(c => c.status === "pending").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "granted":
        return <Badge className="bg-green-100 text-green-800">Granted</Badge>;
      case "withdrawn":
        return <Badge variant="destructive">Withdrawn</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg">
            <CheckSquare className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Consent Management</h1>
            <p className="text-slate-600">DPDP Act compliant consent tracking</p>
          </div>
        </div>
        <Button>
          <FileCheck className="h-4 w-4 mr-2" />
          Request Consent
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-slate-600" />
              <div>
                <p className="text-sm text-slate-600">Total Workers</p>
                <p className="text-2xl font-bold">168</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckSquare className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Consents Granted</p>
                <p className="text-2xl font-bold text-green-700">{grantedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Pending Consents</p>
                <p className="text-2xl font-bold text-amber-700">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Consent Records</CardTitle>
          <CardDescription>Track data processing consents under DPDP Act</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker Name</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {consents.map((consent) => (
                  <TableRow key={consent.id}>
                    <TableCell className="font-medium">{consent.workerName}</TableCell>
                    <TableCell>{consent.purpose}</TableCell>
                    <TableCell>{getStatusBadge(consent.status)}</TableCell>
                    <TableCell>{consent.date !== "-" ? new Date(consent.date).toLocaleDateString("en-IN") : "-"}</TableCell>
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
