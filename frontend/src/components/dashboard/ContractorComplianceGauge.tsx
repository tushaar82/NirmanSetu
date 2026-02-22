import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PolarAngleAxis,
} from "recharts";
import { Users, CheckCircle, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ContractorStatus {
  compliant: number;
  atRisk: number;
  nonCompliant: number;
}

interface ContractorComplianceGaugeProps {
  data?: ContractorStatus;
  overallScore?: number;
  className?: string;
}

const defaultData: ContractorStatus = {
  compliant: 12,
  atRisk: 3,
  nonCompliant: 1,
};

export function ContractorComplianceGauge({
  data = defaultData,
  overallScore = 85,
  className,
}: ContractorComplianceGaugeProps) {
  const total = data.compliant + data.atRisk + data.nonCompliant;

  const chartData = [
    {
      name: "Score",
      value: overallScore,
      fill: overallScore >= 80 ? "#10b981" : overallScore >= 60 ? "#f59e0b" : "#dc2626",
    },
  ];

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-violet-500" />
            Contractor Compliance
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-700 h-8 gap-1">
            View All
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Gauge Chart */}
        <div className="relative h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="70%"
              innerRadius="60%"
              outerRadius="100%"
              data={chartData}
              startAngle={180}
              endAngle={0}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 100]}
                tick={false}
              />
              <RadialBar
                background
                dataKey="value"
                cornerRadius={10}
                fill={chartData[0].fill}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-4">
            <span
              className={cn(
                "text-3xl font-bold",
                overallScore >= 80
                  ? "text-emerald-600"
                  : overallScore >= 60
                  ? "text-amber-600"
                  : "text-red-600"
              )}
            >
              {overallScore}%
            </span>
            <span className="text-xs text-slate-500">Compliance Rate</span>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          {/* Compliant */}
          <div className="text-center p-2 bg-emerald-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-emerald-700">{data.compliant}</p>
            <p className="text-xs text-emerald-600">Compliant</p>
          </div>

          {/* At Risk */}
          <div className="text-center p-2 bg-amber-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <p className="text-lg font-bold text-amber-700">{data.atRisk}</p>
            <p className="text-xs text-amber-600">At Risk</p>
          </div>

          {/* Non-Compliant */}
          <div className="text-center p-2 bg-red-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <XCircle className="h-3.5 w-3.5 text-red-600" />
            </div>
            <p className="text-lg font-bold text-red-700">{data.nonCompliant}</p>
            <p className="text-xs text-red-600">Non-Compliant</p>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Total Contractors</span>
            <span className="font-semibold text-slate-900">{total}</span>
          </div>
          {data.nonCompliant > 0 && (
            <div className="mt-2 flex items-center gap-2 p-2 bg-red-50 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
              <p className="text-xs text-red-700">
                {data.nonCompliant} contractor{data.nonCompliant > 1 ? "s" : ""} require immediate attention
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
