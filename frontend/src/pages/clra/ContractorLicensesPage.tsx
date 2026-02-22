import { Award, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ContractorLicensesPage() {
  // Mock data - in real app, fetch from API
  const licenses = [
    {
      id: "L001",
      contractorName: "ABC Construction Pvt Ltd",
      licenseNumber: "MH-CLRA-2024-001",
      validFrom: "2024-01-15",
      validTo: "2025-01-14",
      maxWorkers: 50,
      status: "active",
      daysRemaining: 320,
    },
    {
      id: "L002",
      contractorName: "XYZ Builders",
      licenseNumber: "MH-CLRA-2024-045",
      validFrom: "2024-03-01",
      validTo: "2025-02-28",
      maxWorkers: 30,
      status: "active",
      daysRemaining: 365,
    },
    {
      id: "L003",
      contractorName: "Metro Contractors",
      licenseNumber: "MH-CLRA-2023-112",
      validFrom: "2023-06-01",
      validTo: "2024-05-31",
      maxWorkers: 75,
      status: "expiring_soon",
      daysRemaining: 15,
    },
  ];

  const getStatusBadge = (status: string, daysRemaining: number) => {
    if (status === "expired" || daysRemaining <= 0) {
      return <Badge variant="destructive">Expired</Badge>;
    }
    if (daysRemaining <= 30) {
      return <Badge className="bg-amber-100 text-amber-800">Expiring Soon</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800">Active</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Award className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Form V - Contractor Licenses</h1>
            <p className="text-slate-600">Principal employer certificates for contractors</p>
          </div>
        </div>
        
        <Button>
          <Award className="h-4 w-4 mr-2" />
          Issue New License
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-slate-600">Active Licenses</p>
                <p className="text-2xl font-bold">2</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-slate-600">Expiring Soon</p>
                <p className="text-2xl font-bold">1</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-slate-600">Total Workers Covered</p>
                <p className="text-2xl font-bold">155</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contractor Licenses</CardTitle>
          <CardDescription>Manage CLRA contractor licenses and certificates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contractor</TableHead>
                  <TableHead>License Number</TableHead>
                  <TableHead>Valid From</TableHead>
                  <TableHead>Valid To</TableHead>
                  <TableHead>Max Workers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {licenses.map((license) => (
                  <TableRow key={license.id}>
                    <TableCell className="font-medium">{license.contractorName}</TableCell>
                    <TableCell>{license.licenseNumber}</TableCell>
                    <TableCell>{new Date(license.validFrom).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{new Date(license.validTo).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{license.maxWorkers}</TableCell>
                    <TableCell>{getStatusBadge(license.status, license.daysRemaining)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">View</Button>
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
