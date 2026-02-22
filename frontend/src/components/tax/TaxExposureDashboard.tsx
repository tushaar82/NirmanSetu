import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Receipt, 
  Calculator,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { taxExposureDashboardApi } from "@/api";
import type { TaxExposureDashboard as TaxExposureType, TaxAlert } from "@/types";

interface TaxExposureDashboardProps {
  projectId: string;
}

export function TaxExposureDashboard({ projectId }: TaxExposureDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["taxExposure", projectId, selectedMonth, selectedYear],
    queryFn: () => taxExposureDashboardApi.dashboard.getDashboard(projectId, selectedMonth, selectedYear),
  });

  const { data: alertsData } = useQuery({
    queryKey: ["taxAlerts", projectId],
    queryFn: () => taxExposureDashboardApi.alerts.getAll({ projectId }),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSeverityColor = (severity: TaxAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const dashboard = dashboardData?.data;
  const alerts = alertsData?.data?.data || [];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tax Liability</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(dashboard?.summary.totalGstLiability || 0)}
                </p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Receipt className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Input Tax Credit</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(dashboard?.summary.inputTaxCreditClaimed || 0)}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <ArrowDownRight className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">TDS Liability</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(dashboard?.summary.totalTdsLiability || 0)}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <Building2 className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Net Exposure</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(dashboard?.summary.netTaxExposure || 0)}
                </p>
              </div>
              <div className="p-2 bg-amber-100 rounded-full">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="gst" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="gst">GST Analysis</TabsTrigger>
          <TabsTrigger value="tds">TDS Summary</TabsTrigger>
          <TabsTrigger value="alerts">Alerts ({alerts.length})</TabsTrigger>
        </TabsList>

        {/* GST Analysis */}
        <TabsContent value="gst" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Output GST */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Output GST (Sales)</CardTitle>
                <CardDescription>GST on outward supplies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Residential - Affordable</p>
                      <p className="text-xs text-muted-foreground">1% without ITC</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(dashboard?.gstBreakdown.outputGst.residential.affordable.totalGst || 0)}
                      </p>
                      <Badge variant="outline" className="text-xs">No ITC</Badge>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Residential - Standard</p>
                      <p className="text-xs text-muted-foreground">5% without ITC</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(dashboard?.gstBreakdown.outputGst.residential.standard.totalGst || 0)}
                      </p>
                      <Badge variant="outline" className="text-xs">No ITC</Badge>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Commercial</p>
                      <p className="text-xs text-muted-foreground">12% with ITC</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(dashboard?.gstBreakdown.outputGst.commercial.totalGst || 0)}
                      </p>
                      <Badge variant="outline" className="text-xs bg-green-50">ITC Allowed</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Input GST */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Input GST (Purchases)</CardTitle>
                <CardDescription>GST on construction materials</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Cement</p>
                      <p className="text-xs text-muted-foreground">28% GST (HSN: 2523)</p>
                    </div>
                    <p className="font-semibold">
                      {formatCurrency(dashboard?.gstBreakdown.inputGst.cement.totalGst || 0)}
                    </p>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Steel</p>
                      <p className="text-xs text-muted-foreground">18% GST (HSN: 72)</p>
                    </div>
                    <p className="font-semibold">
                      {formatCurrency(dashboard?.gstBreakdown.inputGst.steel.totalGst || 0)}
                    </p>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Labor Services</p>
                      <p className="text-xs text-muted-foreground">18% GST (SAC: 9954)</p>
                    </div>
                    <p className="font-semibold">
                      {formatCurrency(dashboard?.gstBreakdown.inputGst.laborServices.totalGst || 0)}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center">
                    <p className="font-medium">Net GST Payable</p>
                    <p className="text-xl font-bold text-primary">
                      {formatCurrency(dashboard?.gstBreakdown.netGstPayable || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Embedded Costs Warning */}
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-900">Embedded GST Costs</p>
                  <p className="text-sm text-amber-700">
                    For residential projects without ITC, GST paid on materials becomes embedded cost. 
                    Consider this in your project feasibility analysis.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TDS Summary */}
        <TabsContent value="tds" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>TDS Summary (FY 2025-26)</CardTitle>
              <CardDescription>Tax Deducted at Source under various sections</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Section 194C - Contractors</p>
                    <p className="text-xs text-muted-foreground">1% (Individual) / 2% (Company)</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency(dashboard?.tdsBreakdown.section194C.tdsDeducted || 0)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Threshold: ₹30,000/transaction
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Section 194J - Professional Fees</p>
                    <p className="text-xs text-muted-foreground">10% (Threshold: ₹50,000)</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency(dashboard?.tdsBreakdown.section194J.tdsDeducted || 0)}
                    </p>
                    <Badge variant="outline" className="text-xs bg-green-50">Updated FY 25-26</Badge>
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Section 194I - Rent</p>
                    <p className="text-xs text-muted-foreground">2% (Plant) / 10% (Land/Building)</p>
                  </div>
                  <p className="font-semibold">
                    {formatCurrency(dashboard?.tdsBreakdown.section194I?.tdsDeducted || 0)}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-muted-foreground">Total TDS Deducted</p>
                  <p className="font-semibold">{formatCurrency(dashboard?.tdsBreakdown.totalTdsDeducted || 0)}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-muted-foreground">Total TDS Payable</p>
                  <p className="font-semibold">{formatCurrency(dashboard?.tdsBreakdown.totalTdsPayable || 0)}</p>
                </div>
                {(dashboard?.tdsBreakdown.shortfall || 0) > 0 && (
                  <div className="flex justify-between items-center text-red-600">
                    <p>Shortfall</p>
                    <p className="font-bold">{formatCurrency(dashboard?.tdsBreakdown.shortfall || 0)}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts */}
        <TabsContent value="alerts" className="space-y-4">
          {alerts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <p className="text-lg font-medium">No Tax Alerts</p>
                <p className="text-muted-foreground">All tax compliance items are up to date</p>
              </CardContent>
            </Card>
          ) : (
            alerts.map((alert) => (
              <Card key={alert.id} className={getSeverityColor(alert.severity)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{alert.title}</p>
                        <Badge variant="outline" className="text-xs uppercase">{alert.type}</Badge>
                      </div>
                      <p className="text-sm opacity-90">{alert.description}</p>
                      {alert.amount && (
                        <p className="text-sm font-semibold mt-1">
                          Amount: {formatCurrency(alert.amount)}
                        </p>
                      )}
                      {alert.dueDate && (
                        <p className="text-sm mt-1">
                          Due Date: {new Date(alert.dueDate).toLocaleDateString("en-IN")}
                        </p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" variant="secondary">
                          {alert.actionRequired}
                        </Button>
                        <Button size="sm" variant="outline">
                          Acknowledge
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
