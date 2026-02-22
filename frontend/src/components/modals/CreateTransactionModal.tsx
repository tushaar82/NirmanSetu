import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  IndianRupee,
  Calculator,
  Receipt,
  FileText,
  Percent,
  Landmark,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Check,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

// HSN Codes for construction services
const hsnCodes = [
  { code: "9954", description: "Construction Services", gstRate: 18 },
  { code: "995411", description: "Construction of Residential Buildings", gstRate: 5 },
  { code: "995412", description: "Construction of Commercial Buildings", gstRate: 12 },
  { code: "995413", description: "Construction of Industrial Buildings", gstRate: 18 },
  { code: "995421", description: "Civil Engineering Works", gstRate: 18 },
  { code: "995422", description: "Electrical Installation", gstRate: 18 },
  { code: "995423", description: "Plumbing & Sanitary Works", gstRate: 18 },
  { code: "995424", description: "HVAC Installation", gstRate: 18 },
  { code: "995432", description: "Painting & Decorating", gstRate: 18 },
  { code: "995433", description: "Floor & Wall Tiling", gstRate: 18 },
];

// TDS Sections for construction
const tdsSections = [
  { section: "194C", description: "Contractor Payment", rate: 1, threshold: 30000 },
  { section: "194C", description: "Sub-contractor Payment", rate: 1, threshold: 30000 },
  { section: "194J", description: "Professional Fees", rate: 10, threshold: 30000 },
  { section: "194H", description: "Commission/Brokerage", rate: 5, threshold: 15000 },
  { section: "194I", description: "Rent - Plant & Machinery", rate: 2, threshold: 240000 },
  { section: "194I", description: "Rent - Land/Building", rate: 10, threshold: 240000 },
];

interface TransactionFormData {
  transactionType: "expense" | "income" | "transfer" | "journal";
  category: string;
  projectId: string;
  vendorName: string;
  vendorGstin?: string;
  vendorPan?: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  basicAmount: number;
  hsnCode: string;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  isInterState: boolean;
  reverseCharge: boolean;
  tdsApplicable: boolean;
  tdsSection?: string;
  tdsRate: number;
  tdsAmount: number;
  grossAmount: number;
  totalDeductions: number;
  netAmount: number;
  paymentMode: "bank_transfer" | "cash" | "cheque" | "upi" | "credit";
  paymentDate?: string;
  referenceNumber?: string;
  isEscrowTransaction: boolean;
  escrowUtilizationType: "construction" | "land_cost" | "approval_charges" | "not_applicable";
  notes?: string;
}

interface CreateTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: { id: string; name: string }[];
}

const categories = {
  expense: [
    { value: "materials", label: "Materials (Cement, Steel, etc.)" },
    { value: "labor", label: "Labor & Wages" },
    { value: "contractor", label: "Contractor Payments" },
    { value: "equipment", label: "Equipment & Machinery" },
    { value: "consultancy", label: "Consultancy Fees" },
    { value: "approvals", label: "Approvals & Permits" },
    { value: "utilities", label: "Utilities (Water, Electricity)" },
    { value: "rent", label: "Rent & Leasing" },
    { value: "travel", label: "Travel & Conveyance" },
    { value: "office", label: "Office Expenses" },
    { value: "marketing", label: "Marketing & Sales" },
    { value: "insurance", label: "Insurance" },
    { value: "taxes", label: "Taxes & Duties" },
    { value: "interest", label: "Interest Payments" },
  ],
  income: [
    { value: "customer_advance", label: "Customer Advance" },
    { value: "installment", label: "Customer Installment" },
    { value: "bank_loan", label: "Bank Loan Disbursement" },
    { value: "other_income", label: "Other Income" },
  ],
  transfer: [
    { value: "escrow_transfer", label: "Escrow Account Transfer" },
    { value: "inter_bank", label: "Inter-Bank Transfer" },
  ],
  journal: [
    { value: "journal_entry", label: "Journal Entry" },
  ],
};

export function CreateTransactionModal({
  isOpen,
  onClose,
  projects,
}: CreateTransactionModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [calculationPreview, setCalculationPreview] = useState<any>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
  } = useForm<TransactionFormData>({
    defaultValues: {
      transactionType: "expense",
      gstRate: 18,
      isInterState: false,
      reverseCharge: false,
      tdsApplicable: false,
      paymentMode: "bank_transfer",
      isEscrowTransaction: false,
      escrowUtilizationType: "not_applicable",
    },
  });

  // Auto-calculate GST and totals
  useEffect(() => {
    const basicAmount = Number(watch("basicAmount")) || 0;
    const gstRate = Number(watch("gstRate")) || 0;
    const isInterState = watch("isInterState");
    const tdsApplicable = watch("tdsApplicable");
    const tdsRate = Number(watch("tdsRate")) || 0;

    let cgst = 0, sgst = 0, igst = 0;

    if (isInterState) {
      igst = (basicAmount * gstRate) / 100;
    } else {
      cgst = (basicAmount * (gstRate / 2)) / 100;
      sgst = (basicAmount * (gstRate / 2)) / 100;
    }

    const totalGst = cgst + sgst + igst;
    const grossAmount = basicAmount + totalGst;

    let tdsAmount = 0;
    if (tdsApplicable && tdsRate > 0) {
      tdsAmount = (basicAmount * tdsRate) / 100;
    }

    const netAmount = grossAmount - tdsAmount;

    setValue("cgst", cgst);
    setValue("sgst", sgst);
    setValue("igst", igst);
    setValue("grossAmount", grossAmount);
    setValue("tdsAmount", tdsAmount);
    setValue("totalDeductions", tdsAmount);
    setValue("netAmount", netAmount);

    setCalculationPreview({
      basicAmount,
      cgst,
      sgst,
      igst,
      totalGst,
      grossAmount,
      tdsAmount,
      netAmount,
    });
  }, [
    watch("basicAmount"),
    watch("gstRate"),
    watch("isInterState"),
    watch("tdsApplicable"),
    watch("tdsRate"),
  ]);

  // Update GST rate when HSN code changes
  const handleHsnChange = (hsnCode: string) => {
    const hsn = hsnCodes.find((h) => h.code === hsnCode);
    if (hsn) {
      setValue("hsnCode", hsn.code);
      setValue("gstRate", hsn.gstRate);
    }
  };

  // Update TDS rate when section changes
  const handleTdsSectionChange = (sectionDesc: string) => {
    const tds = tdsSections.find((t) => t.description === sectionDesc);
    if (tds) {
      setValue("tdsSection", tds.section);
      setValue("tdsRate", tds.rate);
    }
  };

  const createTransactionMutation = useMutation({
    mutationFn: async (data: TransactionFormData) => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return { success: true, data };
    },
    onSuccess: () => {
      toast.success("Transaction recorded successfully!");
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["financial"] });
      reset();
      setCurrentStep(1);
      onClose();
    },
    onError: () => {
      toast.error("Failed to record transaction");
    },
  });

  const onSubmit = (data: TransactionFormData) => {
    createTransactionMutation.mutate(data);
  };

  const handleClose = () => {
    if (!createTransactionMutation.isPending) {
      reset();
      setCurrentStep(1);
      onClose();
    }
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const steps = [
    { number: 1, title: "Basic", icon: FileText },
    { number: 2, title: "GST/TDS", icon: Calculator },
    { number: 3, title: "Payment", icon: IndianRupee },
    { number: 4, title: "Review", icon: Check },
  ];

  const transactionType = watch("transactionType");
  const currentCategories = categories[transactionType] || categories.expense;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Receipt className="h-5 w-5 text-amber-600" />
            Record Financial Transaction
          </DialogTitle>
          <DialogDescription>
            Enter transaction details with GST and TDS compliance
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between py-3 border-b text-xs">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-1 px-2 py-1 rounded transition-colors",
                  currentStep === step.number
                    ? "bg-amber-50 text-amber-700"
                    : currentStep > step.number
                    ? "text-green-600"
                    : "text-gray-400"
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                    currentStep === step.number
                      ? "bg-amber-600 text-white"
                      : currentStep > step.number
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  )}
                >
                  {currentStep > step.number ? "✓" : step.number}
                </div>
                <span className="hidden sm:block font-medium">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-4 h-0.5 mx-1",
                    currentStep > step.number ? "bg-green-500" : "bg-gray-200"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4">
          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Transaction Type</Label>
                  <Select
                    value={watch("transactionType")}
                    onValueChange={(value: any) => setValue("transactionType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                      <SelectItem value="journal">Journal Entry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={watch("category")}
                    onValueChange={(value) => setValue("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentCategories.map((cat: { value: string; label: string }) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Project</Label>
                <Select
                  value={watch("projectId")}
                  onValueChange={(value) => setValue("projectId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Vendor/Party Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      placeholder="Vendor/Customer name"
                      {...register("vendorName")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>GSTIN (if registered)</Label>
                    <Input
                      placeholder="27AABCU9603R1ZM"
                      maxLength={15}
                      {...register("vendorGstin")}
                    />
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <Label>PAN Number</Label>
                  <Input
                    placeholder="AABCU9603R"
                    maxLength={10}
                    {...register("vendorPan")}
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Document Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Invoice/Ref Number</Label>
                    <Input
                      placeholder="INV-001"
                      {...register("invoiceNumber")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Invoice Date</Label>
                    <Input type="date" {...register("invoiceDate")} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: GST & TDS */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <Card className="border-blue-200 bg-blue-50/50">
                <CardContent className="p-4 space-y-4">
                  <h4 className="text-sm font-medium text-blue-800 flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    GST Details
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>HSN Code</Label>
                      <Select
                        value={watch("hsnCode")}
                        onValueChange={handleHsnChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select HSN" />
                        </SelectTrigger>
                        <SelectContent>
                          {hsnCodes.map((hsn) => (
                            <SelectItem key={hsn.code} value={hsn.code}>
                              {hsn.code} - {hsn.description} ({hsn.gstRate}%)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>GST Rate (%)</Label>
                      <Select
                        value={String(watch("gstRate"))}
                        onValueChange={(value) => setValue("gstRate", Number(value))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">0% (Exempt)</SelectItem>
                          <SelectItem value="5">5%</SelectItem>
                          <SelectItem value="12">12%</SelectItem>
                          <SelectItem value="18">18%</SelectItem>
                          <SelectItem value="28">28%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="isInterState"
                        checked={watch("isInterState")}
                        onCheckedChange={(checked) =>
                          setValue("isInterState", checked as boolean)
                        }
                      />
                      <Label htmlFor="isInterState" className="text-sm">
                        Inter-State Supply (IGST)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="reverseCharge"
                        checked={watch("reverseCharge")}
                        onCheckedChange={(checked) =>
                          setValue("reverseCharge", checked as boolean)
                        }
                      />
                      <Label htmlFor="reverseCharge" className="text-sm">
                        Reverse Charge Applicable
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-amber-50/50">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                      <Percent className="h-4 w-4" />
                      TDS (Tax Deducted at Source)
                    </h4>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="tdsApplicable"
                        checked={watch("tdsApplicable")}
                        onCheckedChange={(checked) =>
                          setValue("tdsApplicable", checked as boolean)
                        }
                      />
                      <Label htmlFor="tdsApplicable" className="text-sm">
                        TDS Applicable
                      </Label>
                    </div>
                  </div>

                  {watch("tdsApplicable") && (
                    <div className="grid grid-cols-2 gap-4 animate-in fade-in">
                      <div className="space-y-2">
                        <Label>Section</Label>
                        <Select
                          value={watch("tdsSection")}
                          onValueChange={handleTdsSectionChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select section" />
                          </SelectTrigger>
                          <SelectContent>
                            {tdsSections.map((tds, idx) => (
                              <SelectItem key={idx} value={tds.description}>
                                {tds.section} - {tds.description} ({tds.rate}%)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>TDS Rate (%)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          {...register("tdsRate", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="space-y-2">
                <Label>Basic Amount (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Enter amount"
                  {...register("basicAmount", { valueAsNumber: true })}
                />
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Payment Mode</Label>
                  <Select
                    value={watch("paymentMode")}
                    onValueChange={(value: any) => setValue("paymentMode", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank_transfer">Bank Transfer (NEFT/RTGS/IMPS)</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="credit">Credit (Pay Later)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Payment Date</Label>
                  <Input type="date" {...register("paymentDate")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Reference Number (UTR/Chq No)</Label>
                <Input
                  placeholder="Transaction reference"
                  {...register("referenceNumber")}
                />
              </div>

              <Card className="border-purple-200 bg-purple-50/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-purple-800 flex items-center gap-2">
                      <Landmark className="h-4 w-4" />
                      RERA Escrow Account
                    </h4>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="isEscrowTransaction"
                        checked={watch("isEscrowTransaction")}
                        onCheckedChange={(checked) =>
                          setValue("isEscrowTransaction", checked as boolean)
                        }
                      />
                      <Label htmlFor="isEscrowTransaction" className="text-sm">
                        Escrow Transaction
                      </Label>
                    </div>
                  </div>

                  {watch("isEscrowTransaction") && (
                    <div className="animate-in fade-in">
                      <Label className="text-sm">Utilization Purpose</Label>
                      <Select
                        value={watch("escrowUtilizationType")}
                        onValueChange={(value: any) =>
                          setValue("escrowUtilizationType", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="construction">Construction Cost (70%)</SelectItem>
                          <SelectItem value="land_cost">Land Cost (30%)</SelectItem>
                          <SelectItem value="approval_charges">Approval Charges</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-purple-600 mt-2">
                        As per RERA, minimum 70% of collections must be used for construction & land cost
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="space-y-2">
                <Label>Notes/Remarks</Label>
                <textarea
                  className="w-full min-h-[80px] px-3 py-2 border rounded-md text-sm"
                  placeholder="Additional notes..."
                  {...register("notes")}
                />
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h4 className="font-medium text-gray-900">Transaction Summary</h4>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Type:</span>
                      <Badge className="ml-2 capitalize">{watch("transactionType")}</Badge>
                    </div>
                    <div>
                      <span className="text-gray-500">Category:</span>
                      <span className="ml-2">{watch("category")}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Vendor:</span>
                      <span className="ml-2">{watch("vendorName")}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Invoice:</span>
                      <span className="ml-2">{watch("invoiceNumber")}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium mb-3">Amount Breakdown</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Basic Amount</span>
                        <span>₹{calculationPreview?.basicAmount.toLocaleString("en-IN")}</span>
                      </div>

                      {calculationPreview?.cgst > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">CGST ({watch("gstRate") / 2}%)</span>
                          <span>₹{calculationPreview?.cgst.toLocaleString("en-IN")}</span>
                        </div>
                      )}
                      {calculationPreview?.sgst > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">SGST ({watch("gstRate") / 2}%)</span>
                          <span>₹{calculationPreview?.sgst.toLocaleString("en-IN")}</span>
                        </div>
                      )}
                      {calculationPreview?.igst > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">IGST ({watch("gstRate")}%)</span>
                          <span>₹{calculationPreview?.igst.toLocaleString("en-IN")}</span>
                        </div>
                      )}

                      <div className="flex justify-between font-medium border-t pt-2">
                        <span>Gross Amount</span>
                        <span>₹{calculationPreview?.grossAmount.toLocaleString("en-IN")}</span>
                      </div>

                      {calculationPreview?.tdsAmount > 0 && (
                        <div className="flex justify-between text-red-600">
                          <span>TDS ({watch("tdsSection")})</span>
                          <span>-₹{calculationPreview?.tdsAmount.toLocaleString("en-IN")}</span>
                        </div>
                      )}

                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Net Amount</span>
                        <span className="text-green-600">
                          ₹{calculationPreview?.netAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {watch("isEscrowTransaction") && (
                    <div className="bg-purple-50 border border-purple-200 rounded p-3 text-sm">
                      <div className="flex items-center gap-2 text-purple-800">
                        <Landmark className="h-4 w-4" />
                        <span className="font-medium">Escrow Transaction</span>
                      </div>
                      <p className="text-purple-600 mt-1">
                        Purpose: {watch("escrowUtilizationType")?.replace("_", " ")}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <p className="text-xs text-amber-700">
                  Please verify all details before submitting. GST invoices will be 
                  included in GSTR-1 filing and TDS will be tracked for Form 26Q.
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1 || createTransactionMutation.isPending}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button type="button" onClick={nextStep}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={createTransactionMutation.isPending}
                className="bg-amber-600 hover:bg-amber-700"
              >
                {createTransactionMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Recording...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Record Transaction
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
