import { FileCheck, Building2, Users, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export function SDFCompliancePage() {
  const complianceItems = [
    { id: 1, requirement: "Significant Data Fiduciary Registration", status: "completed", progress: 100 },
    { id: 2, requirement: "Data Protection Officer Appointment", status: "completed", progress: 100 },
    { id: 3, requirement: "Data Protection Impact Assessment", status: "in_progress", progress: 75 },
    { id: 4, requirement: "Annual Compliance Audit", status: "pending", progress: 0 },
    { id: 5, requirement: "Grievance Redressal Mechanism", status: "completed", progress: 100 },
  ];

  const overallProgress = Math.round(
    complianceItems.reduce((sum, item) => sum + item.progress, 0) / complianceItems.length
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg">
            <FileCheck className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">SDF Compliance</h1>
            <p className="text-slate-600">Significant Data Fiduciary compliance requirements</p>
          </div>
        </div>
        <Button>
          <FileCheck className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-slate-600" />
              <div>
                <p className="text-sm text-slate-600">Organization Type</p>
                <p className="text-lg font-bold">SDF</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-slate-600" />
              <div>
                <p className="text-sm text-slate-600">Data Principals</p>
                <p className="text-2xl font-bold">10,000+</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className={overallProgress === 100 ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className={`h-5 w-5 ${overallProgress === 100 ? "text-green-600" : "text-amber-600"}`} />
              <div>
                <p className={`text-sm ${overallProgress === 100 ? "text-green-600" : "text-amber-600"}`}>Overall Compliance</p>
                <p className={`text-2xl font-bold ${overallProgress === 100 ? "text-green-700" : "text-amber-700"}`}>{overallProgress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compliance Requirements</CardTitle>
          <CardDescription>SDF obligations under DPDP Act 2023</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {complianceItems.map((item) => (
            <div key={item.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">{item.requirement}</span>
                {getStatusBadge(item.status)}
              </div>
              <Progress value={item.progress} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
