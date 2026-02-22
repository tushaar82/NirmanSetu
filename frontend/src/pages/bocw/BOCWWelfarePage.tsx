import { Heart, Gift, Info, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function BOCWWelfarePage() {
  const benefits = [
    { id: 1, name: "Accident Insurance", description: "₹2 lakh coverage for workplace accidents", eligible: 168, claimed: 12 },
    { id: 2, name: "Pension Scheme", description: "Monthly pension after 60 years of age", eligible: 45, claimed: 3 },
    { id: 3, name: "Maternity Benefit", description: "₹3,000 per child (max 2 children)", eligible: 23, claimed: 8 },
    { id: 4, name: "Education Assistance", description: "Up to ₹1,000 per year for 2 children", eligible: 89, claimed: 34 },
    { id: 5, name: "Medical Assistance", description: "Up to ₹2,000 per year for treatment", eligible: 156, claimed: 28 },
    { id: 6, name: "Funeral Expenses", description: "₹5,000 for funeral expenses", eligible: 168, claimed: 2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Heart className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welfare Benefits</h1>
          <p className="text-slate-600">BOCW welfare board benefits and claims management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Benefits Claimed (YTD)</p>
                <p className="text-2xl font-bold text-green-700">87</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Gift className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">Total Amount Disbursed</p>
                <p className="text-2xl font-bold text-blue-700">₹4.2L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Info className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm text-amber-600">Pending Claims</p>
                <p className="text-2xl font-bold text-amber-700">15</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {benefits.map((benefit) => (
          <Card key={benefit.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Gift className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{benefit.name}</CardTitle>
                    <CardDescription>{benefit.description}</CardDescription>
                  </div>
                </div>
                <Button size="sm">Claim</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">Eligible Workers</p>
                  <p className="text-xl font-bold">{benefit.eligible}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Claims Processed</p>
                  <p className="text-xl font-bold text-green-700">{benefit.claimed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
