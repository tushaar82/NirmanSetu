import { FileText, Download, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function WagesRegisterPage() {
  // Mock data - in real app, fetch from API
  const wageEntries = [
    {
      id: 1,
      workerName: "Rajesh Kumar",
      daysWorked: 26,
      basicWages: 15600,
      dearnessAllowance: 2340,
      overtime: 1200,
      grossWages: 19140,
      deductions: { pf: 1872, esi: 0, advance: 0, fines: 0, other: 0, total: 1872 },
      netWages: 17268,
      status: "paid",
    },
    {
      id: 2,
      workerName: "Suresh Patel",
      daysWorked: 24,
      basicWages: 14400,
      dearnessAllowance: 2160,
      overtime: 800,
      grossWages: 17360,
      deductions: { pf: 1728, esi: 0, advance: 2000, fines: 0, other: 0, total: 3728 },
      netWages: 13632,
      status: "paid",
    },
    {
      id: 3,
      workerName: "Amit Singh",
      daysWorked: 25,
      basicWages: 15000,
      dearnessAllowance: 2250,
      overtime: 1000,
      grossWages: 18250,
      deductions: { pf: 1800, esi: 0, advance: 0, fines: 0, other: 0, total: 1800 },
      netWages: 16450,
      status: "pending",
    },
  ];

  const totalGross = wageEntries.reduce((sum, e) => sum + e.grossWages, 0);
  const totalDeductions = wageEntries.reduce((sum, e) => sum + e.deductions.total, 0);
  const totalNet = wageEntries.reduce((sum, e) => sum + e.netWages, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Form XVII - Register of Wages</h1>
            <p className="text-slate-600">Wage register for contract workers</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Workers</p>
            <p className="text-2xl font-bold">{wageEntries.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Gross</p>
            <p className="text-2xl font-bold text-blue-600">₹{totalGross.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Deductions</p>
            <p className="text-2xl font-bold text-red-600">₹{totalDeductions.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Net Payable</p>
            <p className="text-2xl font-bold text-green-600">₹{totalNet.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Wage Entries</CardTitle>
          <CardDescription>Wage period: February 2026</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker Name</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Basic</TableHead>
                  <TableHead>D.A.</TableHead>
                  <TableHead>OT</TableHead>
                  <TableHead>Gross</TableHead>
                  <TableHead>Deductions</TableHead>
                  <TableHead>Net</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wageEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.workerName}</TableCell>
                    <TableCell>{entry.daysWorked}</TableCell>
                    <TableCell>₹{entry.basicWages.toLocaleString()}</TableCell>
                    <TableCell>₹{entry.dearnessAllowance.toLocaleString()}</TableCell>
                    <TableCell>₹{entry.overtime.toLocaleString()}</TableCell>
                    <TableCell className="font-medium">₹{entry.grossWages.toLocaleString()}</TableCell>
                    <TableCell className="text-red-600">-₹{entry.deductions.total.toLocaleString()}</TableCell>
                    <TableCell className="font-bold text-green-600">₹{entry.netWages.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={entry.status === "paid" ? "default" : "secondary"}>
                        {entry.status}
                      </Badge>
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
