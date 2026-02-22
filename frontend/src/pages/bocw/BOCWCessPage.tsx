import { Calculator, Info, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BocwCessCalculator } from "@/components/bocw/BocwCessCalculator";

export function BOCWCessPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Calculator className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">BOCW Cess Calculator</h1>
          <p className="text-slate-600">Building and Other Construction Workers Welfare Cess</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">Cess Rate</p>
                <p className="text-2xl font-bold text-blue-700">1%</p>
                <p className="text-xs text-blue-500">of construction cost</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">YTD Collection</p>
                <p className="text-2xl font-bold text-green-700">₹12.5L</p>
                <p className="text-xs text-green-500">Across all projects</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Pending Calculation</p>
                <p className="text-2xl font-bold text-amber-700">3</p>
                <p className="text-xs text-amber-500">Projects this month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BocwCessCalculator />
    </div>
  );
}
