import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { approvalMatrixApi } from "@/api/approvalMatrix.api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Network,
  Plus,
  Settings,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Trash2,
  Edit,
  Building,
  FileText,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type {
  ApprovalRule,
  ApprovalWorkflow,
  ApprovalInstance,
} from "@/types/approvalMatrix";

const transactionTypes = [
  { value: "payment_requisition", label: "Payment Requisition" },
  { value: "purchase_order", label: "Purchase Order" },
  { value: "advance_request", label: "Advance Request" },
  { value: "budget_transfer", label: "Budget Transfer" },
  { value: "contract_amendment", label: "Contract Amendment" },
  { value: "vendor_onboarding", label: "Vendor Onboarding" },
];

const approvalLevels = [
  { value: 1, label: "Level 1" },
  { value: 2, label: "Level 2" },
  { value: 3, label: "Level 3" },
  { value: 4, label: "Level 4" },
  { value: 5, label: "Level 5" },
];

const userRoles = [
  { value: "site_supervisor", label: "Site Supervisor" },
  { value: "project_manager", label: "Project Manager" },
  { value: "finance_manager", label: "Finance Manager" },
  { value: "ca_accountant", label: "CA/Accountant" },
  { value: "compliance_officer", label: "Compliance Officer" },
  { value: "director", label: "Director/CEO" },
  { value: "vendor", label: "Vendor/Contractor" },
];

export function ApprovalMatrixSettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("rules");
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<ApprovalWorkflow | null>(null);
  const [isRuleDialogOpen, setIsRuleDialogOpen] = useState(false);
  const [isWorkflowDialogOpen, setIsWorkflowDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ApprovalRule | null>(null);

  // Queries
  const { data: rules, isLoading: rulesLoading } = useQuery({
    queryKey: ["approval-rules"],
    queryFn: () => approvalMatrixApi.getRules(),
  });

  const { data: workflows, isLoading: workflowsLoading } = useQuery({
    queryKey: ["approval-workflows"],
    queryFn: () => approvalMatrixApi.getWorkflows(),
  });

  const { data: instances, isLoading: instancesLoading } = useQuery({
    queryKey: ["approval-instances"],
    queryFn: () => approvalMatrixApi.getInstances(),
  });

  // Mutations
  const createRuleMutation = useMutation({
    mutationFn: approvalMatrixApi.createRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-rules"] });
      setIsRuleDialogOpen(false);
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ApprovalRule> }) =>
      approvalMatrixApi.updateRule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-rules"] });
      setIsRuleDialogOpen(false);
      setEditingRule(null);
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: approvalMatrixApi.deleteRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-rules"] });
    },
  });

  const toggleRuleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      approvalMatrixApi.toggleRuleStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-rules"] });
    },
  });

  const handleSaveRule = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const ruleData = {
      transactionType: formData.get("transactionType") as string,
      minAmount: parseFloat(formData.get("minAmount") as string) || 0,
      maxAmount: formData.get("maxAmount")
        ? parseFloat(formData.get("maxAmount") as string)
        : undefined,
      requiredApprovers: parseInt(formData.get("requiredApprovers") as string),
      approverRoles: formData.getAll("approverRoles") as string[],
      escalationAfterHours: parseInt(
        formData.get("escalationAfterHours") as string
      ),
      isActive: true,
    };

    if (editingRule) {
      updateRuleMutation.mutate({ id: editingRule.id, data: ruleData });
    } else {
      createRuleMutation.mutate(ruleData);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case "escalated":
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-700">
            <ArrowRight className="w-3 h-3 mr-1" />
            Escalated
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTransactionTypeIcon = (type: string) => {
    switch (type) {
      case "payment_requisition":
        return <DollarSign className="w-4 h-4" />;
      case "purchase_order":
        return <FileText className="w-4 h-4" />;
      case "advance_request":
        return <DollarSign className="w-4 h-4" />;
      case "vendor_onboarding":
        return <Building className="w-4 h-4" />;
      default:
        return <Briefcase className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Approval Matrix</h1>
          <p className="text-muted-foreground">
            Configure multi-level approval workflows and rules
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isRuleDialogOpen} onOpenChange={setIsRuleDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingRule(null);
                  setIsRuleDialogOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingRule ? "Edit Approval Rule" : "Create Approval Rule"}
                </DialogTitle>
                <DialogDescription>
                  Configure approval requirements based on transaction type and
                  amount
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveRule} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Transaction Type</Label>
                    <Select
                      name="transactionType"
                      defaultValue={editingRule?.transactionType}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {transactionTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Required Approvers</Label>
                    <Select
                      name="requiredApprovers"
                      defaultValue={String(
                        editingRule?.requiredApprovers || 1
                      )}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select count" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((num) => (
                          <SelectItem key={num} value={String(num)}>
                            {num} approver{num > 1 ? "s" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Minimum Amount (₹)</Label>
                    <Input
                      name="minAmount"
                      type="number"
                      defaultValue={editingRule?.minAmount}
                      placeholder="0"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Maximum Amount (₹) - Optional</Label>
                    <Input
                      name="maxAmount"
                      type="number"
                      defaultValue={editingRule?.maxAmount}
                      placeholder="No limit"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Approver Roles (Select multiple)</Label>
                  <div className="grid grid-cols-2 gap-2 border rounded-lg p-3">
                    {userRoles.map((role) => (
                      <div
                        key={role.value}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          name="approverRoles"
                          value={role.value}
                          defaultChecked={editingRule?.approverRoles?.includes(
                            role.value
                          )}
                        />
                        <Label className="text-sm font-normal">
                          {role.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Escalation After (Hours)</Label>
                  <Input
                    name="escalationAfterHours"
                    type="number"
                    defaultValue={editingRule?.escalationAfterHours || 24}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Auto-escalate if not approved within this time
                  </p>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsRuleDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingRule ? "Update Rule" : "Create Rule"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Rules</p>
                <p className="text-2xl font-bold">
                  {rules?.filter((r) => r.isActive).length || 0}
                </p>
              </div>
              <Network className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Workflows</p>
                <p className="text-2xl font-bold">{workflows?.length || 0}</p>
              </div>
              <Settings className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">
                  {instances?.filter((i) => i.status === "pending").length ||
                    0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Escalated</p>
                <p className="text-2xl font-bold">
                  {instances?.filter((i) => i.status === "escalated").length ||
                    0}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="rules">Approval Rules</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="instances">Active Instances</TabsTrigger>
        </TabsList>

        {/* Rules Tab */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Rules</CardTitle>
              <CardDescription>
                Define approval requirements based on transaction type and
                amount thresholds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Amount Range</TableHead>
                    <TableHead>Approvers Required</TableHead>
                    <TableHead>Allowed Roles</TableHead>
                    <TableHead>Escalation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rulesLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : rules?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        No approval rules configured
                      </TableCell>
                    </TableRow>
                  ) : (
                    rules?.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTransactionTypeIcon(rule.transactionType)}
                            <span className="capitalize">
                              {rule.transactionType.replace(/_/g, " ")}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatCurrency(rule.minAmount)} -
                          {rule.maxAmount
                            ? formatCurrency(rule.maxAmount)
                            : "∞"}
                        </TableCell>
                        <TableCell>{rule.requiredApprovers}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {rule.approverRoles.slice(0, 2).map((role) => (
                              <Badge
                                key={role}
                                variant="outline"
                                className="text-xs"
                              >
                                {role.replace(/_/g, " ")}
                              </Badge>
                            ))}
                            {rule.approverRoles.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{rule.approverRoles.length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{rule.escalationAfterHours}h</TableCell>
                        <TableCell>
                          <Checkbox
                            checked={rule.isActive}
                            onCheckedChange={(checked) =>
                              toggleRuleMutation.mutate({
                                id: rule.id,
                                isActive: checked as boolean,
                              })
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditingRule(rule);
                                setIsRuleDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteRuleMutation.mutate(rule.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Workflows Tab */}
        <TabsContent value="workflows" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Workflows</CardTitle>
              <CardDescription>
                Pre-configured approval chains for different transaction types
              </CardDescription>
            </CardHeader>
            <CardContent>
              {workflowsLoading ? (
                <div className="text-center py-8">Loading...</div>
              ) : workflows?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No workflows configured
                </div>
              ) : (
                <div className="space-y-4">
                  {workflows?.map((workflow) => (
                    <Card key={workflow.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg capitalize">
                              {workflow.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {workflow.description}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline">{workflow.type}</Badge>
                              <Badge
                                variant={
                                  workflow.isActive ? "default" : "secondary"
                                }
                              >
                                {workflow.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedWorkflow(workflow)}
                          >
                            <Users className="w-4 h-4 mr-2" />
                            View Chain
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {selectedWorkflow && (
            <Dialog
              open={!!selectedWorkflow}
              onOpenChange={() => setSelectedWorkflow(null)}
            >
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>{selectedWorkflow.name}</DialogTitle>
                  <DialogDescription>Approval chain workflow</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {selectedWorkflow.steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                          {index + 1}
                        </div>
                        {index < selectedWorkflow.steps.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 p-3 border rounded-lg">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">
                              {step.role.replace(/_/g, " ")}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Level {step.level} • {step.action} required
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">
                              {step.isMandatory ? "Mandatory" : "Optional"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {step.escalateAfterHours}h escalation
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </TabsContent>

        {/* Active Instances Tab */}
        <TabsContent value="instances" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Approval Instances</CardTitle>
              <CardDescription>
                Real-time tracking of pending approvals and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Requester</TableHead>
                    <TableHead>Current Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Pending Since</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {instancesLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : instances?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        No active approval instances
                      </TableCell>
                    </TableRow>
                  ) : (
                    instances?.map((instance) => (
                      <TableRow key={instance.id}>
                        <TableCell className="font-medium">
                          {instance.referenceNumber}
                        </TableCell>
                        <TableCell className="capitalize">
                          {instance.transactionType.replace(/_/g, " ")}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(instance.transactionAmount)}
                        </TableCell>
                        <TableCell>{instance.requesterName}</TableCell>
                        <TableCell>Level {instance.currentLevel}</TableCell>
                        <TableCell>{getStatusBadge(instance.status)}</TableCell>
                        <TableCell>
                          {new Date(
                            instance.currentStepStartedAt
                          ).toLocaleDateString("en-IN")}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
