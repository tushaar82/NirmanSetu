import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  MessageSquare,
  FileText,
  History,
  AlertTriangle,
  Send,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
// import { documentsApi } from "@/api";

type ApprovalStatus = "draft" | "pending" | "under_review" | "approved" | "rejected";

interface ApprovalAction {
  id: string;
  action: "submit" | "review" | "approve" | "reject" | "request_changes";
  performedBy: {
    id: string;
    name: string;
    role: string;
  };
  performedAt: string;
  comments?: string;
}

interface Approver {
  id: string;
  name: string;
  role: string;
  department: string;
  level: number;
  status: "pending" | "approved" | "rejected" | "current";
  actionDate?: string;
}

interface DocumentApprovalWorkflowProps {
  isOpen: boolean;
  onClose: () => void;
  document: {
    id: string;
    name: string;
    type: string;
    uploadedBy: string;
    uploadedAt: string;
    currentStatus: ApprovalStatus;
    version: string;
  };
  currentUser: {
    id: string;
    name: string;
    role: string;
    canApprove: boolean;
    approvalLevel: number;
  };
}

const mockApprovalHistory: ApprovalAction[] = [
  {
    id: "1",
    action: "submit",
    performedBy: { id: "u1", name: "Rahul Sharma", role: "Site Engineer" },
    performedAt: "2026-02-20T10:30:00Z",
    comments: "Submitted for approval",
  },
];

const mockApprovers: Approver[] = [
  {
    id: "a1",
    name: "Priya Patel",
    role: "Project Manager",
    department: "Operations",
    level: 1,
    status: "approved",
    actionDate: "2026-02-20T14:30:00Z",
  },
  {
    id: "a2",
    name: "Amit Kumar",
    role: "Finance Head",
    department: "Finance",
    level: 2,
    status: "current",
  },
  {
    id: "a3",
    name: "Neha Gupta",
    role: "Compliance Officer",
    department: "Legal",
    level: 3,
    status: "pending",
  },
];

const statusConfig: Record<ApprovalStatus, { label: string; color: string; icon: any }> = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-700", icon: FileText },
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  under_review: { label: "Under Review", color: "bg-blue-100 text-blue-700", icon: User },
  approved: { label: "Approved", color: "bg-green-100 text-green-700", icon: CheckCircle },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700", icon: XCircle },
};

export function DocumentApprovalWorkflow({
  isOpen,
  onClose,
  document,
  currentUser,
}: DocumentApprovalWorkflowProps) {
  const [activeTab, setActiveTab] = useState("workflow");
  const [comments, setComments] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("");
  const queryClient = useQueryClient();

  const isCurrentApprover =
    currentUser.canApprove &&
    mockApprovers.some(
      (a) => a.status === "current" && a.role === currentUser.role
    );

  const approvalMutation = useMutation({
    mutationFn: async (_data: {
      action: "approve" | "reject" | "request_changes";
      comments: string;
      documentId: string;
    }) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { success: true };
    },
    onSuccess: (_, variables) => {
      const actionText =
        variables.action === "approve"
          ? "approved"
          : variables.action === "reject"
          ? "rejected"
          : "sent back for changes";
      toast.success(`Document ${actionText} successfully`);
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setComments("");
      setSelectedAction("");
      onClose();
    },
    onError: () => {
      toast.error("Failed to process approval action");
    },
  });

  const handleAction = (action: "approve" | "reject" | "request_changes") => {
    approvalMutation.mutate({
      action,
      comments,
      documentId: document.id,
    });
  };

  const StatusIcon = statusConfig[document.currentStatus].icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Document Approval Workflow
              </DialogTitle>
              <DialogDescription className="mt-1">
                Review and approve document: <strong>{document.name}</strong>
              </DialogDescription>
            </div>
            <Badge
              className={cn(
                "flex items-center gap-1",
                statusConfig[document.currentStatus].color
              )}
            >
              <StatusIcon className="h-3 w-3" />
              {statusConfig[document.currentStatus].label}
            </Badge>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="workflow">Workflow</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          {/* Workflow Tab */}
          <TabsContent value="workflow" className="space-y-4">
            {/* Approval Chain Visualization */}
            <Card>
              <CardContent className="p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-4">
                  Approval Chain
                </h4>
                <div className="space-y-4">
                  {mockApprovers.map((approver, index) => (
                    <div key={approver.id} className="relative">
                      {/* Connector Line */}
                      {index < mockApprovers.length - 1 && (
                        <div
                          className={cn(
                            "absolute left-4 top-10 w-0.5 h-6",
                            approver.status === "approved"
                              ? "bg-green-500"
                              : "bg-gray-200"
                          )}
                        />
                      )}

                      <div
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border",
                          approver.status === "current"
                            ? "bg-blue-50 border-blue-200"
                            : approver.status === "approved"
                            ? "bg-green-50 border-green-200"
                            : "bg-gray-50 border-gray-200"
                        )}
                      >
                        <div
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                            approver.status === "approved"
                              ? "bg-green-500 text-white"
                              : approver.status === "current"
                              ? "bg-blue-500 text-white"
                              : "bg-gray-200 text-gray-600"
                          )}
                        >
                          {approver.status === "approved" ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            approver.level
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{approver.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {approver.role}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500">
                            {approver.department} • Level {approver.level}
                          </p>
                        </div>

                        <div className="text-right">
                          {approver.status === "approved" && approver.actionDate && (
                            <div className="flex items-center gap-1 text-green-600 text-xs">
                              <CheckCircle className="h-3 w-3" />
                              Approved
                            </div>
                          )}
                          {approver.status === "current" && (
                            <Badge className="bg-blue-100 text-blue-700">
                              Current
                            </Badge>
                          )}
                          {approver.status === "pending" && (
                            <span className="text-xs text-gray-400">Pending</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Section (Only for current approver) */}
            {isCurrentApprover && (
              <Card className="border-amber-200 bg-amber-50/50">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2 text-amber-800">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-medium">Your Action Required</span>
                  </div>

                  <div className="space-y-3">
                    <Select
                      value={selectedAction}
                      onValueChange={setSelectedAction}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select action..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approve">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            Approve Document
                          </div>
                        </SelectItem>
                        <SelectItem value="reject">
                          <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-red-600" />
                            Reject Document
                          </div>
                        </SelectItem>
                        <SelectItem value="request_changes">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-amber-600" />
                            Request Changes
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    <Textarea
                      placeholder="Add your comments..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      className="min-h-[100px]"
                    />

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setSelectedAction("");
                          setComments("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-1 bg-amber-600 hover:bg-amber-700"
                        disabled={!selectedAction || approvalMutation.isPending}
                        onClick={() =>
                          handleAction(selectedAction as "approve" | "reject" | "request_changes")
                        }
                      >
                        {approvalMutation.isPending ? (
                          <>
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Submit
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Document Info */}
            <div className="bg-gray-50 rounded-lg p-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-500">Document Type:</span>
                  <p className="font-medium">{document.type}</p>
                </div>
                <div>
                  <span className="text-gray-500">Version:</span>
                  <p className="font-medium">{document.version}</p>
                </div>
                <div>
                  <span className="text-gray-500">Uploaded By:</span>
                  <p className="font-medium">{document.uploadedBy}</p>
                </div>
                <div>
                  <span className="text-gray-500">Upload Date:</span>
                  <p className="font-medium">
                    {new Date(document.uploadedAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-4 flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Approval History
                </h4>
                <div className="space-y-4">
                  {mockApprovalHistory.map((action) => (
                    <div
                      key={action.id}
                      className="flex gap-3 pb-4 border-b last:border-0 last:pb-0"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-amber-100 text-amber-700 text-xs">
                          {action.performedBy.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">
                            {action.performedBy.name}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {action.performedBy.role}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 capitalize">
                          {action.action.replace("_", " ")}
                        </p>
                        {action.comments && (
                          <div className="mt-2 bg-gray-50 p-2 rounded text-sm">
                            {action.comments}
                          </div>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(action.performedAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-4">
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-700 mb-2">
                  {document.name}
                </h4>
                <p className="text-sm text-gray-500 mb-4">
                  Preview not available. Download to view the full document.
                </p>
                <Button variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Download Document
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
