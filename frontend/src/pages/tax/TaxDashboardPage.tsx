import { Calculator, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TaxExposureDashboard } from "@/components/tax/TaxExposureDashboard";

export function TaxDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Calculator className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tax Exposure Dashboard</h1>
          <p className="text-slate-600">GST, TDS, and RCM compliance tracking</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">GST Filed</p>
                <p className="text-2xl font-bold text-green-700">12/12</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">TDS Deposited</p>
                <p className="text-2xl font-bold text-blue-700">₹8.5L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">RCM Pending</p>
                <p className="text-2xl font-bold text-amber-700">₹1.2L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600">Input Credit</p>
                <p className="text-2xl font-bold text-purple-700">₹15.3L</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <TaxExposureDashboard projectId="demo-project" />
    </div>
  );
}
