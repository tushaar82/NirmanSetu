import { Receipt, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function GSTReturnsPage() {
  const returns = [
    { id: "GSTR1-022025", type: "GSTR-1", period: "Feb 2025", dueDate: "2025-03-11", filedDate: "2025-03-05", status: "filed" },
    { id: "GSTR3B-022025", type: "GSTR-3B", period: "Feb 2025", dueDate: "2025-03-20", filedDate: "2025-03-15", status: "filed" },
    { id: "GSTR1-032025", type: "GSTR-1", period: "Mar 2025", dueDate: "2025-04-11", filedDate: "-", status: "pending" },
    { id: "GSTR3B-032025", type: "GSTR-3B", period: "Mar 2025", dueDate: "2025-04-20", filedDate: "-", status: "pending" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "filed":
        return <Badge className="bg-green-100 text-green-800">Filed</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      default:
        return <Badge variant="destructive">Overdue</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Receipt className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">GST Returns</h1>
            <p className="text-slate-600">File and track GST return filings</p>
          </div>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          File New Return
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Returns Filed (FY)</p>
                <p className="text-2xl font-bold text-green-700">22</p>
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
                <p className="text-2xl font-bold text-amber-700">2</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-red-600">Overdue</p>
                <p className="text-2xl font-bold text-red-700">0</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>GST Return History</CardTitle>
          <CardDescription>Track all GST return filings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Return ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Filed Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returns.map((ret) => (
                  <TableRow key={ret.id}>
                    <TableCell className="font-medium">{ret.id}</TableCell>
                    <TableCell>{ret.type}</TableCell>
                    <TableCell>{ret.period}</TableCell>
                    <TableCell>{new Date(ret.dueDate).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell>{ret.filedDate !== "-" ? new Date(ret.filedDate).toLocaleDateString("en-IN") : "-"}</TableCell>
                    <TableCell>{getStatusBadge(ret.status)}</TableCell>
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
