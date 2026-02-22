import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp, AlertTriangle } from "lucide-react";

interface SafetyDataPoint {
  month: string;
  incidents: number;
  nearMisses: number;
  safetyScore: number;
}

interface SafetyTrendChartProps {
  data?: SafetyDataPoint[];
  className?: string;
}

const defaultData: SafetyDataPoint[] = [
  { month: "Jan", incidents: 3, nearMisses: 8, safetyScore: 82 },
  { month: "Feb", incidents: 2, nearMisses: 6, safetyScore: 85 },
  { month: "Mar", incidents: 4, nearMisses: 10, safetyScore: 78 },
  { month: "Apr", incidents: 1, nearMisses: 4, safetyScore: 90 },
  { month: "May", incidents: 2, nearMisses: 5, safetyScore: 87 },
  { month: "Jun", incidents: 0, nearMisses: 3, safetyScore: 95 },
];

export function SafetyTrendChart({
  data = defaultData,
  className,
}: SafetyTrendChartProps) {
  // Calculate trend
  const recentIncidents = data.slice(-3).reduce((sum, d) => sum + d.incidents, 0);
  const previousIncidents = data.slice(0, 3).reduce((sum, d) => sum + d.incidents, 0);
  const incidentTrend = previousIncidents > 0
    ? ((recentIncidents - previousIncidents) / previousIncidents) * 100
    : 0;

  const currentSafetyScore = data[data.length - 1]?.safetyScore || 0;
  const hasImprovingTrend = incidentTrend < 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Safety Trend Analysis
          </CardTitle>
          <div className="flex items-center gap-2 text-sm">
            {hasImprovingTrend ? (
              <>
                <TrendingDown className="h-4 w-4 text-emerald-500" />
                <span className="text-emerald-600 font-medium">
                  {Math.abs(incidentTrend).toFixed(0)}% improvement
                </span>
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 text-red-500" />
                <span className="text-red-600 font-medium">
                  {incidentTrend.toFixed(0)}% increase
                </span>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine
                yAxisId="left"
                y={0}
                stroke="#dc2626"
                strokeDasharray="3 3"
                label={{ value: 'Target: Zero', position: 'insideBottomRight', fill: '#dc2626', fontSize: 10 }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="incidents"
                name="Incidents"
                stroke="#dc2626"
                strokeWidth={2}
                dot={{ fill: '#dc2626', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="nearMisses"
                name="Near Misses"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#f59e0b', strokeWidth: 0, r: 3 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="safetyScore"
                name="Safety Score"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 0, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-red-500 rounded-full" />
            <span className="text-slate-600">Incidents</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-amber-500 rounded-full border-dashed" style={{ borderTop: '2px dashed #f59e0b', background: 'transparent', height: 0 }} />
            <span className="text-slate-600">Near Misses</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-emerald-500 rounded-full" />
            <span className="text-slate-600">Safety Score</span>
          </div>
        </div>

        {/* Current Status */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Current Safety Score</span>
            <span
              className={`text-lg font-bold ${
                currentSafetyScore >= 90
                  ? 'text-emerald-600'
                  : currentSafetyScore >= 75
                  ? 'text-amber-600'
                  : 'text-red-600'
              }`}
            >
              {currentSafetyScore}/100
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
