import { useState } from "react";
import { Calculator, AlertTriangle, CheckCircle, Info, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { reraThresholdApi } from "@/api";
import type { ReraThresholdInput, ReraThresholdResult } from "@/types";

const initialInput: ReraThresholdInput = {
  landAreaSqm: 0,
  totalUnits: 0,
  projectType: "residential",
  phases: 1,
  hasOC: false,
  marketingStarted: false,
};

export function ReraThresholdCalculator() {
  const [input, setInput] = useState<ReraThresholdInput>(initialInput);
  const [result, setResult] = useState<ReraThresholdResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    if (input.landAreaSqm <= 0 && input.totalUnits <= 0) {
      toast.error("Please enter land area or number of units");
      return;
    }

    setLoading(true);
    try {
      const response = await reraThresholdApi.calculateThreshold(input);
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        toast.error(response.message || "Failed to calculate");
      }
    } catch (error) {
      toast.error("Error calculating threshold");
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            MahaRERA Threshold Calculator
          </CardTitle>
          <CardDescription>
            Determine if your project requires MahaRERA registration based on Maharashtra RERA Rules, 2017
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="landArea">Land Area (sq. meters)</Label>
              <Input
                id="landArea"
                type="number"
                placeholder="e.g., 600"
                value={input.landAreaSqm || ""}
                onChange={(e) =>
                  setInput({ ...input, landAreaSqm: parseFloat(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Registration mandatory if {`>`} 500 sq.m
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="units">Total Units</Label>
              <Input
                id="units"
                type="number"
                placeholder="e.g., 10"
                value={input.totalUnits || ""}
                onChange={(e) =>
                  setInput({ ...input, totalUnits: parseInt(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Registration mandatory if {`>`} 8 units (all phases)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="projectType">Project Type</Label>
              <select
                id="projectType"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={input.projectType}
                onChange={(e) =>
                  setInput({ ...input, projectType: e.target.value as ReraThresholdInput["projectType"] })
                }
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="mixed">Mixed Use</option>
                <option value="plotted">Plotted Development</option>
                <option value="redevelopment">Redevelopment</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phases">Number of Phases</Label>
              <Input
                id="phases"
                type="number"
                min={1}
                value={input.phases}
                onChange={(e) =>
                  setInput({ ...input, phases: parseInt(e.target.value) || 1 })
                }
              />
              <p className="text-xs text-muted-foreground">Each phase requires separate registration</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="hasOC"
                checked={input.hasOC}
                onChange={(e) => setInput({ ...input, hasOC: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="hasOC" className="text-sm font-normal cursor-pointer">
                Project has received Occupancy Certificate (OC)
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="marketingStarted"
                checked={input.marketingStarted}
                onChange={(e) => setInput({ ...input, marketingStarted: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="marketingStarted" className="text-sm font-normal cursor-pointer">
                Marketing/Advertisement has already started
              </Label>
            </div>
          </div>

          <Button 
            onClick={handleCalculate} 
            disabled={loading}
            className="w-full"
          >
            {loading ? "Calculating..." : "Check Registration Requirement"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className={result.requiresRegistration ? "border-red-200" : "border-green-200"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.requiresRegistration ? (
                <>
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <span className="text-red-600">Registration Required</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-green-600">Registration Not Required</span>
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Trigger Analysis */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Threshold Analysis</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Land Area</p>
                  <p className="text-lg font-semibold">{result.thresholds.landArea.actual} sq.m</p>
                  <p className="text-xs">
                    Required: {result.thresholds.landArea.required} sq.m
                    {result.thresholds.landArea.exceeded && (
                      <Badge variant="destructive" className="ml-2 text-xs">Exceeded</Badge>
                    )}
                  </p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Unit Count</p>
                  <p className="text-lg font-semibold">{result.thresholds.unitCount.actual} units</p>
                  <p className="text-xs">
                    Required: {result.thresholds.unitCount.required} units
                    {result.thresholds.unitCount.exceeded && (
                      <Badge variant="destructive" className="ml-2 text-xs">Exceeded</Badge>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Compliance Requirements */}
            {result.requiresRegistration && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Compliance Requirements</h4>
                <div className="space-y-2">
                  {result.complianceRequirements.escrowRule && (
                    <div className="flex items-center gap-2 p-2 bg-red-50 rounded">
                      <Info className="h-4 w-4 text-red-500" />
                      <span className="text-sm">
                        <strong>70:30 Escrow Rule:</strong> 70% of buyer collections must be deposited in escrow
                      </span>
                    </div>
                  )}
                  {result.complianceRequirements.qprFiling && (
                    <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                      <Info className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">
                        <strong>Quarterly Progress Reports:</strong> File QPR within 20 days after each quarter
                      </span>
                    </div>
                  )}
                  {result.complianceRequirements.qrCodeDisplay && (
                    <div className="flex items-center gap-2 p-2 bg-purple-50 rounded">
                      <Info className="h-4 w-4 text-purple-500" />
                      <span className="text-sm">
                        <strong>QR Code Display:</strong> Mandatory in all advertisements (2025 directive)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Financial Impact */}
            {result.requiresRegistration && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Estimated Financial Impact</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <p className="text-xs text-amber-700">Estimated Escrow Liability</p>
                    <p className="text-xl font-bold text-amber-800">
                      {formatCurrency(result.estimatedEscrowLiability)}
                    </p>
                    <p className="text-xs text-amber-600">70% of projected collections</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-700">Professional Fees</p>
                    <p className="text-xl font-bold text-blue-800">
                      {formatCurrency(result.estimatedProfessionalFees)}
                    </p>
                    <p className="text-xs text-blue-600">CA, Architect, Engineer certifications</p>
                  </div>
                </div>
              </div>
            )}

            {/* Warnings */}
            {result.warnings.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-amber-600">Warnings</h4>
                {result.warnings.map((warning, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 bg-amber-50 rounded">
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                    <span className="text-sm text-amber-800">{warning}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Timeline */}
            {result.requiresRegistration && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="h-4 w-4" />
                  <span className="font-medium text-sm">Important Dates</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="text-muted-foreground">Registration Deadline:</span>{" "}
                    <span className="font-medium">{new Date(result.timeline.registrationDeadline).toLocaleDateString("en-IN")}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">First QPR Due:</span>{" "}
                    <span className="font-medium">{new Date(result.timeline.firstQprDue).toLocaleDateString("en-IN")}</span>
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
