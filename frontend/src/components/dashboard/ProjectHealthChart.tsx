import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface ProjectHealthData {
  name: string;
  compliant: number;
  atRisk: number;
  overdue: number;
}

interface ProjectHealthChartProps {
  data?: ProjectHealthData[];
}

export function ProjectHealthChart({ data }: ProjectHealthChartProps) {
  // Demo data
  const defaultData: ProjectHealthData[] = [
    { name: "Jan", compliant: 4, atRisk: 2, overdue: 1 },
    { name: "Feb", compliant: 5, atRisk: 1, overdue: 0 },
    { name: "Mar", compliant: 6, atRisk: 2, overdue: 1 },
    { name: "Apr", compliant: 5, atRisk: 3, overdue: 0 },
    { name: "May", compliant: 7, atRisk: 1, overdue: 1 },
    { name: "Jun", compliant: 8, atRisk: 1, overdue: 0 },
  ];

  const chartData = data || defaultData;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Project Health Overview
        </h3>
        <p className="text-sm text-gray-500">Compliance status trends</p>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: "16px" }}
              iconType="circle"
            />
            <Bar
              dataKey="compliant"
              name="Compliant"
              stackId="a"
              fill="#059669"
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="atRisk"
              name="At Risk"
              stackId="a"
              fill="#D97706"
            />
            <Bar
              dataKey="overdue"
              name="Overdue"
              stackId="a"
              fill="#DC2626"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
