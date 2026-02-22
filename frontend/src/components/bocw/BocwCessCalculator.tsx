import { useState } from "react";
import { Coins, AlertCircle, Building, MapPin, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { bocwCessApi } from "@/api";
import type { BocwCessInput, BocwCessCalculation } from "@/types";

const initialInput: BocwCessInput = {
  projectId: "",
  constructionCost: 0,
  landCost: 0,
  projectDurationMonths: 12,
  commencementDate: new Date().toISOString().split("T")[0],
};

const approvingAuthorities = [
  { type: "municipal_corporation" as const, name: "Municipal Corporation", officer: "Assistant Municipal Commissioner / Ward Officer" },
  { type: "city_council" as const, name: "City Council", officer: "Tax Inspector, City Council" },
  { type: "grampanchayat" as const, name: "Grampanchayat", officer: "Village Sevak / Rural Development Officer" },
  { type: "public_enterprise" as const, name: "Public Enterprise", officer: "Executive Engineer" },
];

export function BocwCessCalculator() {
  const [input, setInput] = useState<BocwCessInput>(initialInput);
  const [result, setResult] = useState<BocwCessCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedAuthority, setSelectedAuthority] = typeof approvingAuthorities[0];

  const handleCalculate = async () => {
    if (input.constructionCost <= 0) {
      toast.error("Please enter construction cost");
      return;
    }

    setLoading(true);
    try {
      const response = await bocwCessApi.calculate(input);
      if (response.success && response.data) {
        setResult(response.data);
        // Find matching authority
        const authority = approvingAuthorities.find(a => a.type === response.data.approvingAuthority.type);
        if (authority) setSelectedAuthority(authority);
      } else {
        toast.error(response.message || "Failed to calculate");
      }
    } catch (error) {
      toast.error("Error calculating cess");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5" />
            BOCW Welfare Cess Calculator
          </CardTitle>
          <CardDescription>
            Calculate 1% welfare cess on construction cost as per BOCW Act, 1996
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="constructionCost">Construction Cost (INR)</Label>
              <Input
                id="constructionCost"
                type="number"
                placeholder="e.g., 50000000"
                value={input.constructionCost || ""}
                onChange={(e) =>
                  setInput({ ...input, constructionCost: parseFloat(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Total cost of construction (excluding land value)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="landCost">Land Cost (INR) - Optional</Label>
              <Input
                id="landCost"
                type="number"
                placeholder="e.g., 100000000"
                value={input.landCost || ""}
                onChange={(e) =>
                  setInput({ ...input, landCost: parseFloat(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">For reference only (not included in cess calculation)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Project Duration (Months)</Label>
              <Input
                id="duration"
                type="number"
                min={1}
                value={input.projectDurationMonths}
                onChange={(e) =>
                  setInput({ ...input, projectDurationMonths: parseInt(e.target.value) || 1 })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="commencementDate">Project Commencement Date</Label>
              <Input
                id="commencementDate"
                type="date"
                value={input.commencementDate}
                onChange={(e) => setInput({ ...input, commencementDate: e.target.value })}
              />
            </div>
          </div>

          <Button onClick={handleCalculate} disabled={loading} className="w-full">
            {loading ? "Calculating..." : "Calculate Welfare Cess"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className={result.isOverdue ? "border-red-200" : "border-blue-200"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Cess Calculation Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Main Calculation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">Construction Cost</p>
                <p className="text-2xl font-bold text-blue-900">
                  {formatCurrency(result.constructionCost)}
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-sm text-purple-700">Cess Rate</p>
                <p className="text-2xl font-bold text-purple-900">{result.cessRate}%</p>
                <p className="text-xs text-purple-600">As per BOCW Act</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-700">Cess Amount</p>
                <p className="text-2xl font-bold text-green-900">
                  {formatCurrency(result.cessAmount)}
                </p>
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Calculation Breakdown</h4>
              <div className="bg-muted rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Base Amount (Construction Cost)</span>
                  <span className="font-medium">{formatCurrency(result.calculationBreakdown.baseAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cess Rate</span>
                  <span className="font-medium">{result.calculationBreakdown.cessRate}%</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-sm">
                  <span className="text-muted-foreground">Cess Amount</span>
                  <span className="font-medium">{formatCurrency(result.calculationBreakdown.cessAmount)}</span>
                </div>
                {result.calculationBreakdown.penalty > 0 && (
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Penalty (2% per month)</span>
                    <span className="font-medium">{formatCurrency(result.calculationBreakdown.penalty)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between text-base font-semibold">
                  <span>Total Payable</span>
                  <span>{formatCurrency(result.calculationBreakdown.total)}</span>
                </div>
              </div>
            </div>

            {/* Payment Status */}
            <div className={`p-4 rounded-lg ${result.isOverdue ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className={`h-5 w-5 ${result.isOverdue ? "text-red-500" : "text-green-500"}`} />
                <span className={`font-medium ${result.isOverdue ? "text-red-700" : "text-green-700"}`}>
                  Payment Status
                </span>
              </div>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-muted-foreground">Payment Deadline:</span>{" "}
                  <span className="font-medium">{formatDate(result.paymentDeadline)}</span>
                </p>
                {result.isOverdue && (
                  <p className="text-red-600">
                    <span className="font-medium">Overdue by {result.daysOverdue} days</span>
                    <br />
                    <span className="text-xs">Penalty of 2% per month applies on pending amount</span>
                  </p>
                )}
              </div>
            </div>

            {/* Approving Authority */}
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <Building className="h-5 w-5 text-amber-600" />
                <span className="font-medium text-amber-800">Approving Authority</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-900">{result.approvingAuthority.name}</p>
                    <p className="text-amber-700">{result.approvingAuthority.officer}</p>
                  </div>
                </div>
                <p className="text-xs text-amber-600 mt-2">
                  Deposit cess within 30 days of project commencement or receipt of demand
                </p>
              </div>
            </div>

            {/* Important Notes */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Important Notes</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Cess must be deposited within 30 days of project commencement
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Late payment attracts 2% penalty per month on pending amount
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Registration with Maharashtra BOCW Welfare Board is mandatory for establishments with 10+ workers
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  Workers must complete 90 days to be eligible for welfare benefits
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1">
                <FileText className="h-4 w-4 mr-2" />
                Download Challan
              </Button>
              <Button className="flex-1">
                <Coins className="h-4 w-4 mr-2" />
                Record Payment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
