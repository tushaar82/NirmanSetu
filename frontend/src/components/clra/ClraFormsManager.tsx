import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ClipboardList,
  FileText,
  Calendar,
  Download,
  Printer,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clraFormsApi } from "@/api";

interface ClraFormsManagerProps {
  projectId: string;
}

export function ClraFormsManager({ projectId }: ClraFormsManagerProps) {
  const [selectedDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: formXVIData } = useQuery({
    queryKey: ["clra-xvi", projectId, selectedDate],
    queryFn: () => clraFormsApi.getFormXVI({ projectId, monthYear: selectedDate.slice(0, 7) }),
  });

  const { data: formXVIIData } = useQuery({
    queryKey: ["clra-xvii", projectId, selectedDate],
    queryFn: () => clraFormsApi.getFormXVII({ projectId, period: selectedDate.slice(0, 7) }),
  });

  // Get the first register from the paginated response
  const formXVI = formXVIData?.data?.data?.[0];
  const formXVII = formXVIIData?.data?.data?.[0];

  const getStatusBadge = (status: string | undefined) => {
    if (!status) return <Badge variant="outline">Unknown</Badge>;
    switch (status) {
      case "present":
        return <Badge className="bg-green-100 text-green-800">Present</Badge>;
      case "absent":
        return <Badge variant="destructive">Absent</Badge>;
      case "half_day":
        return <Badge className="bg-amber-100 text-amber-800">Half Day</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">CLRA Statutory Registers</h2>
          <p className="text-sm text-muted-foreground">
            Contract Labour (Regulation and Abolition) Act, 1970 - Maharashtra Rules, 1971
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Select Date
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      <Tabs defaultValue="xvi" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto">
          <TabsTrigger value="xvi" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            Form XVI - Muster Roll
          </TabsTrigger>
          <TabsTrigger value="xvii" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Form XVII - Register of Wages
          </TabsTrigger>
        </TabsList>

        {/* Form XVI - Muster Roll */}
        <TabsContent value="xvi">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5" />
                    Form XVI - Muster Roll
                  </CardTitle>
                  <CardDescription>
                    Daily attendance register as per Maharashtra Contract Labour Rules, 1971
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{new Date(selectedDate).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Sl. No.</TableHead>
                      <TableHead>Worker Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Trade/Designation</TableHead>
                      <TableHead>Location of Work</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Time In</TableHead>
                      <TableHead>Time Out</TableHead>
                      <TableHead>Signature</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formXVI?.dailyEntries?.map((record, index) => (
                      <TableRow key={record.workerId}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{record.workerName}</TableCell>
                        <TableCell className="capitalize">{record.gender}</TableCell>
                        <TableCell>{record.designation}</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>{getStatusBadge(record.daysPresent > 0 ? "present" : "absent")}</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">-</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Workers</p>
                  <p className="text-xl font-bold">{formXVI?.summary?.totalWorkers || 0}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600">Total Man Days</p>
                  <p className="text-xl font-bold text-green-700">{formXVI?.summary?.totalManDays || 0}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600">Overtime Hours</p>
                  <p className="text-xl font-bold text-blue-700">{formXVI?.summary?.totalOvertimeHours || 0}</p>
                </div>
              </div>

              <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-900">Certification Required</p>
                    <p className="text-sm text-amber-700">
                      Form XVI must be maintained daily and preserved for 12 months. 
                      The muster roll is used for generating BOCW 90-day certificates.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Form XVII - Register of Wages */}
        <TabsContent value="xvii">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Form XVII - Register of Wages
                  </CardTitle>
                  <CardDescription>
                    Wage register as per Maharashtra Contract Labour Rules, 1971
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Wage Period</p>
                  <p className="font-medium">{new Date(selectedDate).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Sl. No.</TableHead>
                      <TableHead>Worker Name</TableHead>
                      <TableHead>Days Worked</TableHead>
                      <TableHead>Basic Wages</TableHead>
                      <TableHead>D.A.</TableHead>
                      <TableHead>Overtime</TableHead>
                      <TableHead>Gross</TableHead>
                      <TableHead>Deductions</TableHead>
                      <TableHead>Net Wages</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formXVII?.wageEntries?.map((record, index) => (
                      <TableRow key={record.workerId}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{record.workerName}</TableCell>
                        <TableCell>{record.daysWorked}</TableCell>
                        <TableCell>₹{record.basicWages.toLocaleString()}</TableCell>
                        <TableCell>₹{record.dearnessAllowance.toLocaleString()}</TableCell>
                        <TableCell>₹{record.overtimeEarnings.toLocaleString()}</TableCell>
                        <TableCell className="font-medium">₹{record.grossWages.toLocaleString()}</TableCell>
                        <TableCell className="text-red-600">
                          -₹{record.deductions.total.toLocaleString()}
                        </TableCell>
                        <TableCell className="font-bold text-green-600">
                          ₹{record.netWagesPaid.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Workers Paid</p>
                  <p className="text-xl font-bold">{formXVII?.summary?.totalWorkers || 0}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600">Total Gross</p>
                  <p className="text-xl font-bold text-blue-700">
                    ₹{formXVII?.summary?.totalGross?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm text-red-600">Total Deductions</p>
                  <p className="text-xl font-bold text-red-700">
                    ₹{formXVII?.summary?.totalDeductions?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600">Total Net Payable</p>
                  <p className="text-xl font-bold text-green-700">
                    ₹{formXVII?.summary?.totalNetPayable?.toLocaleString() || 0}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download Wage Slip
                </Button>
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Export Register
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
