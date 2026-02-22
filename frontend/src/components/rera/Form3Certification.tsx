import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  FileCheck, 
  Wallet, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Building2,
  HardHat,
  Calculator,
  Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { reraForm3Api } from "@/api";
import type { Form3Certification, Form3WithdrawalRequest, CostCategory } from "@/types";

interface Form3CertificationProps {
  projectId: string;
}

export function Form3Certification({ projectId }: Form3CertificationProps) {
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState<string>("");
  const [withdrawalPurpose, setWithdrawalPurpose] = useState<string>("");

  const { data: form3Data, refetch } = useQuery({
    queryKey: ["form3", projectId],
    queryFn: () => reraForm3Api.getByProjectId(projectId),
  });

  const withdrawalMutation = useMutation({
    mutationFn: reraForm3Api.withdraw,
    onSuccess: () => {
      toast.success("Withdrawal request submitted successfully");
      setShowWithdrawalModal(false);
      refetch();
    },
    onError: () => {
      toast.error("Failed to submit withdrawal request");
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const handleWithdrawalSubmit = () => {
    const amount = parseFloat(withdrawalAmount);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!withdrawalPurpose.trim()) {
      toast.error("Please enter withdrawal purpose");
      return;
    }

    const request: Form3WithdrawalRequest = {
      projectId,
      amount,
      purpose: withdrawalPurpose,
      withdrawalDate: new Date().toISOString(),
      bankAccountNumber: "",
      bankAccountName: "",
      bankName: "",
      ifscCode: "",
    };

    withdrawalMutation.mutate(request);
  };

  const form3 = form3Data?.data;

  if (!form3) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isFormValid = form3.caApproval.status === "approved" && 
                      form3.architectApproval.status === "approved" && 
                      form3.engineerApproval.status === "approved";

  const canWithdraw = isFormValid && form3.withdrawalLimit > 0;

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {isFormValid ? (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-medium text-green-900">Form 3 Certified</p>
                <p className="text-sm text-green-700">
                  All approvals obtained. Withdrawal limit: {formatCurrency(form3.withdrawalLimit)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
              <div>
                <p className="font-medium text-amber-900">Pending Approvals</p>
                <p className="text-sm text-amber-700">
                  Form 3 requires approvals from Architect, Engineer, and Chartered Accountant
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Escrow Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Collections</p>
                <p className="text-2xl font-bold">{formatCurrency(form3.escrowSummary.totalCollections)}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Wallet className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Escrow Balance</p>
                <p className="text-2xl font-bold">{formatCurrency(form3.escrowSummary.balanceInEscrow)}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <Building2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatPercent(form3.escrowSummary.percentageInEscrow)} of collections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Withdrawal Limit</p>
                <p className={`text-2xl font-bold ${canWithdraw ? "text-green-600" : "text-muted-foreground"}`}>
                  {formatCurrency(form3.withdrawalLimit)}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <Calculator className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on physical progress & 70:30 rule
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="progress" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="progress">Physical Progress</TabsTrigger>
          <TabsTrigger value="costs">Cost Verification</TabsTrigger>
          <TabsTrigger value="approvals">Approvals</TabsTrigger>
        </TabsList>

        {/* Physical Progress */}
        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardHat className="h-5 w-5" />
                Project Physical Progress
              </CardTitle>
              <CardDescription>Overall: {formatPercent(form3.physicalProgress.overallProgress)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {form3.physicalProgress.milestones.map((milestone) => (
                  <div key={milestone.name} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{milestone.name}</span>
                      <span className="font-medium">{formatPercent(milestone.progress)}</span>
                    </div>
                    <Progress value={milestone.progress} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Verification */}
        <TabsContent value="costs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cost Verification (Form 3)</CardTitle>
              <CardDescription>
                Certified costs as verified by Chartered Accountant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {form3.costVerification.categories.map((category: CostCategory) => (
                  <div key={category.name} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{category.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Estimated: {formatCurrency(category.estimated)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(category.incurred)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatPercent((category.incurred / category.estimated) * 100)} of estimate
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total Estimated Cost</span>
                  <span className="font-medium">{formatCurrency(form3.costVerification.totalEstimated)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Total Cost Incurred</span>
                  <span className="font-medium">{formatCurrency(form3.costVerification.totalIncurred)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-2 border-t">
                  <span>Progress Ratio</span>
                  <span>
                    {formatPercent((form3.costVerification.totalIncurred / form3.costVerification.totalEstimated) * 100)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Approvals */}
        <TabsContent value="approvals" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Architect Approval */}
            <Card className={form3.architectApproval.status === "approved" ? "border-green-200" : "border-amber-200"}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Form 1 - Architect
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={form3.architectApproval.status === "approved" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                  {form3.architectApproval.status === "approved" ? "Approved" : "Pending"}
                </Badge>
                {form3.architectApproval.approvedBy && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Approved by: {form3.architectApproval.approvedBy}
                    </p>
                    <p className="text-muted-foreground">
                      Date: {new Date(form3.architectApproval.approvedAt!).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Engineer Approval */}
            <Card className={form3.engineerApproval.status === "approved" ? "border-green-200" : "border-amber-200"}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <HardHat className="h-4 w-4" />
                  Form 2 - Engineer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={form3.engineerApproval.status === "approved" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                  {form3.engineerApproval.status === "approved" ? "Approved" : "Pending"}
                </Badge>
                {form3.engineerApproval.approvedBy && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Approved by: {form3.engineerApproval.approvedBy}
                    </p>
                    <p className="text-muted-foreground">
                      Date: {new Date(form3.engineerApproval.approvedAt!).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* CA Approval */}
            <Card className={form3.caApproval.status === "approved" ? "border-green-200" : "border-amber-200"}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  Form 3 - Chartered Accountant
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={form3.caApproval.status === "approved" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                  {form3.caApproval.status === "approved" ? "Certified" : "Pending"}
                </Badge>
                {form3.caApproval.approvedBy && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Certified by: {form3.caApproval.approvedBy}
                    </p>
                    <p className="text-muted-foreground">
                      Date: {new Date(form3.caApproval.approvedAt!).toLocaleDateString("en-IN")}
                    </p>
                    {form3.caApproval.remarks && (
                      <p className="text-muted-foreground italic">
                        "{form3.caApproval.remarks}"
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Withdrawal Action */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-medium">Request Escrow Withdrawal</p>
              <p className="text-sm text-muted-foreground">
                Withdraw funds for land and construction costs (70:30 rule compliance)
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Form 3
              </Button>
              <Button 
                disabled={!canWithdraw}
                onClick={() => setShowWithdrawalModal(true)}
              >
                Request Withdrawal
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Withdrawal Modal */}
      <Dialog open={showWithdrawalModal} onOpenChange={setShowWithdrawalModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request Escrow Withdrawal</DialogTitle>
            <DialogDescription>
              Available limit: {formatCurrency(form3.withdrawalLimit)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Withdrawal Amount (INR)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="e.g., 5000000"
                value={withdrawalAmount}
                onChange={(e) => setWithdrawalAmount(e.target.value)}
                max={form3.withdrawalLimit}
              />
              <p className="text-xs text-muted-foreground">
                Maximum allowed: {formatCurrency(form3.withdrawalLimit)}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="purpose">Withdrawal Purpose</Label>
              <Input
                id="purpose"
                placeholder="e.g., Construction of Block A slabs"
                value={withdrawalPurpose}
                onChange={(e) => setWithdrawalPurpose(e.target.value)}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setShowWithdrawalModal(false)}>
                Cancel
              </Button>
              <Button 
                className="flex-1" 
                onClick={handleWithdrawalSubmit}
                disabled={withdrawalMutation.isPending}
              >
                {withdrawalMutation.isPending ? "Submitting..." : "Submit Request"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
