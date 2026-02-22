import { Percent, Building2, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function TDSPage() {
  const tdsEntries = [
    { id: 1, section: "194C", description: "Contractor Payments", amount: 45000, deposited: 45000, status: "deposited" },
    { id: 2, section: "194J", description: "Professional Fees", amount: 12000, deposited: 12000, status: "deposited" },
    { id: 3, section: "194H", description: "Commission", amount: 8500, deposited: 0, status: "pending" },
    { id: 4, section: "194I", description: "Rent", amount: 25000, deposited: 25000, status: "deposited" },
  ];

  const totalDeducted = tdsEntries.reduce((sum, e) => sum + e.amount, 0);
  const totalDeposited = tdsEntries.reduce((sum, e) => sum + e.deposited, 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "deposited":
        return <Badge className="bg-green-100 text-green-800">Deposited</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Percent className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">TDS Compliance</h1>
            <p className="text-slate-600">Track TDS deductions and deposits</p>
          </div>
        </div>
        <Button>
          <Building2 className="h-4 w-4 mr-2" />
          Generate TDS Return
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total TDS Deducted</p>
            <p className="text-2xl font-bold">₹{totalDeducted.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Deposited</p>
                <p className="text-2xl font-bold text-green-700">₹{totalDeposited.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Pending Deposit</p>
                <p className="text-2xl font-bold text-amber-700">₹{(totalDeducted - totalDeposited).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>TDS Summary</CardTitle>
          <CardDescription>Section-wise TDS deductions for current quarter</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount Deducted</TableHead>
                  <TableHead>Amount Deposited</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tdsEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.section}</TableCell>
                    <TableCell>{entry.description}</TableCell>
                    <TableCell>₹{entry.amount.toLocaleString()}</TableCell>
                    <TableCell>₹{entry.deposited.toLocaleString()}</TableCell>
                    <TableCell>{getStatusBadge(entry.status)}</TableCell>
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
