import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Wallet,
  PiggyBank,
  Receipt,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FinancialMetrics {
  totalCollections: number;
  escrowBalance: number;
  escrowUtilization: number;
  monthlyExpenditure: number;
  pendingInvoices: number;
  gstPayable: number;
  tdsDeducted: number;
}

interface FinancialOverviewWidgetProps {
  metrics?: FinancialMetrics;
  className?: string;
}

const defaultMetrics: FinancialMetrics = {
  totalCollections: 125000000, // 12.5 Crores
  escrowBalance: 92000000, // 9.2 Crores
  escrowUtilization: 73.6,
  monthlyExpenditure: 8500000, // 85 Lakhs
  pendingInvoices: 1250000, // 12.5 Lakhs
  gstPayable: 2250000, // 22.5 Lakhs
  tdsDeducted: 850000, // 8.5 Lakhs
};

function formatCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  } else if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(2)} K`;
  }
  return `₹${amount.toFixed(2)}`;
}

export function FinancialOverviewWidget({
  metrics = defaultMetrics,
  className,
}: FinancialOverviewWidgetProps) {
  const escrowPercentage = (metrics.escrowBalance / metrics.totalCollections) * 100;
  const isEscrowCompliant = escrowPercentage >= 70;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Wallet className="h-4 w-4 text-blue-500" />
            Financial Overview
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-700 h-8 gap-1">
            View Details
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Escrow Status */}
        <div className="p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-slate-700">Escrow Compliance</span>
            </div>
            <div className="flex items-center gap-1.5">
              {!isEscrowCompliant && (
                <AlertCircle className="h-4 w-4 text-red-500" />
              )}
              <span
                className={cn(
                  "text-sm font-bold",
                  isEscrowCompliant ? "text-emerald-600" : "text-red-600"
                )}
              >
                {escrowPercentage.toFixed(1)}%
              </span>
            </div>
          </div>
          <Progress
            value={Math.min(escrowPercentage, 100)}
            className="h-2"
          />
          <div className="flex justify-between mt-1 text-xs text-slate-500">
            <span>Balance: {formatCurrency(metrics.escrowBalance)}</span>
            <span>Target: 70%</span>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Total Collections */}
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="h-3.5 w-3.5 text-blue-600" />
              <span className="text-xs text-slate-600">Collections</span>
            </div>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(metrics.totalCollections)}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              <span className="text-xs text-emerald-600">+12% vs last month</span>
            </div>
          </div>

          {/* Monthly Expenditure */}
          <div className="p-3 bg-amber-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-3.5 w-3.5 text-amber-600" />
              <span className="text-xs text-slate-600">Expenditure</span>
            </div>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(metrics.monthlyExpenditure)}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-slate-500">This month</span>
            </div>
          </div>

          {/* Pending Invoices */}
          <div className="p-3 bg-red-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="h-3.5 w-3.5 text-red-600" />
              <span className="text-xs text-slate-600">Pending Invoices</span>
            </div>
            <p className="text-lg font-bold text-red-600">
              {formatCurrency(metrics.pendingInvoices)}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-red-500">Requires attention</span>
            </div>
          </div>

          {/* TDS Summary */}
          <div className="p-3 bg-violet-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="h-3.5 w-3.5 text-violet-600" />
              <span className="text-xs text-slate-600">TDS Deducted</span>
            </div>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(metrics.tdsDeducted)}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-slate-500">Q1 FY 2025-26</span>
            </div>
          </div>
        </div>

        {/* GST Alert */}
        <div className="flex items-center justify-between p-3 bg-amber-50/50 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
              <Receipt className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">GST Payment Due</p>
              <p className="text-xs text-slate-500">GSTR-3B for March 2025</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-amber-700">
              {formatCurrency(metrics.gstPayable)}
            </p>
            <p className="text-xs text-amber-600">Due in 5 days</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
