import { FileCheck, Download, Calendar, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function BOCWCertificatesPage() {
  const certificates = [
    { id: "C001", workerName: "Rajesh Kumar", issueDate: "2024-02-01", expiryDate: "2024-04-30", daysWorked: 92, status: "valid" },
    { id: "C002", workerName: "Suresh Patel", issueDate: "2024-01-15", expiryDate: "2024-04-14", daysWorked: 88, status: "expiring_soon" },
    { id: "C003", workerName: "Amit Singh", issueDate: "2024-02-10", expiryDate: "2024-05-09", daysWorked: 90, status: "valid" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "valid":
        return <Badge className="bg-green-100 text-green-800">Valid</Badge>;
      case "expiring_soon":
        return <Badge className="bg-amber-100 text-amber-800">Expiring Soon</Badge>;
      default:
        return <Badge variant="destructive">Expired</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <FileCheck className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">90-Day Certificates</h1>
          <p className="text-slate-600">BOCW 90-day work certificates for welfare benefits</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <FileCheck className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Valid Certificates</p>
                <p className="text-2xl font-bold text-green-700">45</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-700">8</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">Pending Generation</p>
                <p className="text-2xl font-bold text-blue-700">12</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generated Certificates</CardTitle>
          <CardDescription>Manage 90-day work certificates for BOCW welfare claims</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certificate ID</TableHead>
                  <TableHead>Worker Name</TableHead>
                  <TableHead>Days Worked</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certificates.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell className="font-medium">{cert.id}</TableCell>
                    <TableCell>{cert.workerName}</TableCell>
                    <TableCell>{cert.daysWorked}</TableCell>
                    <TableCell>{new Date(cert.issueDate).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{new Date(cert.expiryDate).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{getStatusBadge(cert.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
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
