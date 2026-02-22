import { EyeOff, Shield, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AadhaarMaskingPage() {
  const aadhaarRecords = [
    { id: 1, workerName: "Rajesh Kumar", aadhaarNumber: "XXXX-XXXX-1234", masked: true, verified: true },
    { id: 2, workerName: "Suresh Patel", aadhaarNumber: "XXXX-XXXX-5678", masked: true, verified: true },
    { id: 3, workerName: "Amit Singh", aadhaarNumber: "XXXX-XXXX-9012", masked: false, verified: false },
    { id: 4, workerName: "Priya Sharma", aadhaarNumber: "XXXX-XXXX-3456", masked: true, verified: true },
  ];

  const maskedCount = aadhaarRecords.filter(r => r.masked).length;
  const verifiedCount = aadhaarRecords.filter(r => r.verified).length;

  const getStatusBadge = (masked: boolean, verified: boolean) => {
    if (masked && verified) {
      return <Badge className="bg-green-100 text-green-800">Compliant</Badge>;
    }
    if (!masked) {
      return <Badge variant="destructive">Not Masked</Badge>;
    }
    return <Badge variant="secondary">Pending Verification</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-100 rounded-lg">
          <EyeOff className="h-6 w-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Aadhaar Masking</h1>
          <p className="text-slate-600">DPDP compliant Aadhaar number masking</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-slate-600" />
              <div>
                <p className="text-sm text-slate-600">Total Records</p>
                <p className="text-2xl font-bold">{aadhaarRecords.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <EyeOff className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Masked</p>
                <p className="text-2xl font-bold text-green-700">{maskedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">Verified</p>
                <p className="text-2xl font-bold text-blue-700">{verifiedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aadhaar Masking Status</CardTitle>
          <CardDescription>Ensure DPDP compliance with Aadhaar masking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker Name</TableHead>
                  <TableHead>Aadhaar Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {aadhaarRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.workerName}</TableCell>
                    <TableCell className="font-mono">{record.aadhaarNumber}</TableCell>
                    <TableCell>{getStatusBadge(record.masked, record.verified)}</TableCell>
                    <TableCell>
                      {!record.masked && (
                        <Button variant="ghost" size="sm">Mask Now</Button>
                      )}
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
