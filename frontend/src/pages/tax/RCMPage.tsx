import { ArrowRightLeft, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function RCMPage() {
  const rcmEntries = [
    { id: 1, supplier: "ABC Cement Ltd", service: "Cement Supply", amount: 250000, gst: 45000, status: "paid" },
    { id: 2, supplier: "Steel Traders", service: "Steel Supply", amount: 500000, gst: 90000, status: "paid" },
    { id: 3, supplier: "Transport Co", service: "Goods Transport", amount: 75000, gst: 13500, status: "pending" },
    { id: 4, supplier: "Legal Advisors", service: "Legal Services", amount: 50000, gst: 9000, status: "pending" },
  ];

  const totalRCM = rcmEntries.reduce((sum, e) => sum + e.gst, 0);
  const paidRCM = rcmEntries.filter(e => e.status === "paid").reduce((sum, e) => sum + e.gst, 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <ArrowRightLeft className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">RCM Tracker</h1>
            <p className="text-slate-600">Reverse Charge Mechanism compliance tracking</p>
          </div>
        </div>
        <Button>
          <ArrowRightLeft className="h-4 w-4 mr-2" />
          Record RCM Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total RCM Liability</p>
            <p className="text-2xl font-bold">₹{totalRCM.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Paid</p>
                <p className="text-2xl font-bold text-green-700">₹{paidRCM.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Pending</p>
                <p className="text-2xl font-bold text-amber-700">₹{(totalRCM - paidRCM).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>RCM Payments</CardTitle>
          <CardDescription>Track reverse charge mechanism GST payments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>GST (RCM)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rcmEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.supplier}</TableCell>
                    <TableCell>{entry.service}</TableCell>
                    <TableCell>₹{entry.amount.toLocaleString()}</TableCell>
                    <TableCell>₹{entry.gst.toLocaleString()}</TableCell>
                    <TableCell>{getStatusBadge(entry.status)}</TableCell>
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
