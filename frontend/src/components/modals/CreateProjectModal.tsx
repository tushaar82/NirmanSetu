import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Building2,
  MapPin,
  Calendar,
  Users,
  Landmark,
  FileText,
  Loader2,
  MapPinned,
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
import { projectsApi } from "@/api";
import { cn } from "@/lib/utils";

// RERA Project ID format: P5XXXXXXXX (Maharashtra format)
const reraProjectIdRegex = /^P5\d{8}$/;

const createProjectSchema = z.object({
  // Basic Information
  reraProjectId: z
    .string()
    .regex(reraProjectIdRegex, "Invalid RERA ID format. Use P5XXXXXXXX"),
  name: z.string().min(3, "Project name must be at least 3 characters"),
  projectType: z.enum(["residential", "commercial", "mixed_use", "industrial"]),

  // Location
  street: z.string().min(5, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Invalid PIN code"),

  // Project Details
  totalUnits: z.number().min(1, "Must have at least 1 unit"),
  totalAreaSqft: z.number().min(100, "Area must be at least 100 sq ft"),
  startDate: z.string(),
  expectedCompletion: z.string(),

  // Sanction Details
  sanctionedPlanNumber: z.string().min(1, "Sanctioned plan number is required"),
  commencementCertificateNo: z.string().optional(),

  // Escrow Account (RERA Requirement)
  escrowBankName: z.string().min(2, "Bank name is required"),
  escrowAccountNumber: z.string().min(8, "Account number is required"),
  escrowIfscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  escrowBranch: z.string().min(2, "Branch is required"),
});

type CreateProjectFormData = z.infer<typeof createProjectSchema>;

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const projectTypes = [
  { value: "residential", label: "Residential", icon: "🏠" },
  { value: "commercial", label: "Commercial", icon: "🏢" },
  { value: "mixed_use", label: "Mixed Use", icon: "🏘️" },
  { value: "industrial", label: "Industrial", icon: "🏭" },
];

const indianStates = [
  "Maharashtra",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Gujarat",
  "Delhi",
  "Uttar Pradesh",
  "West Bengal",
  "Rajasthan",
  "Kerala",
];

export function CreateProjectModal({ isOpen, onClose }: CreateProjectModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<CreateProjectFormData>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      state: "Maharashtra",
      projectType: "residential",
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: projectsApi.createProject,
    onSuccess: () => {
      toast.success("Project created successfully!");
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      reset();
      setCurrentStep(1);
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to create project");
    },
  });

  const onSubmit = async (data: CreateProjectFormData) => {
    const projectData = {
      reraProjectId: data.reraProjectId,
      name: data.name,
      projectType: data.projectType,
      location: {
        street: data.street,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        country: "India",
      },
      startDate: data.startDate,
      expectedCompletion: data.expectedCompletion,
      totalUnits: data.totalUnits,
      totalAreaSqft: data.totalAreaSqft,
    };

    createProjectMutation.mutate(projectData as any);
  };

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          toast.success("Location captured successfully");
          setIsGettingLocation(false);
        },
        () => {
          toast.error("Unable to get location. Please enter manually.");
          setIsGettingLocation(false);
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser");
      setIsGettingLocation(false);
    }
  };

  const handleClose = () => {
    if (!createProjectMutation.isPending) {
      reset();
      setCurrentStep(1);
      onClose();
    }
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const steps = [
    { number: 1, title: "Basic Info", icon: Building2 },
    { number: 2, title: "Location", icon: MapPin },
    { number: 3, title: "Details", icon: FileText },
    { number: 4, title: "Escrow", icon: Landmark },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            Create New Project
          </DialogTitle>
          <DialogDescription>
            Register a new RERA-compliant real estate project
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between py-4 border-b">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                  currentStep === step.number
                    ? "bg-blue-50 text-blue-700"
                    : currentStep > step.number
                    ? "text-green-600"
                    : "text-gray-400"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                    currentStep === step.number
                      ? "bg-blue-600 text-white"
                      : currentStep > step.number
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  )}
                >
                  {currentStep > step.number ? "✓" : step.number}
                </div>
                <span className="hidden sm:block text-sm font-medium">
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-8 h-0.5 mx-2",
                    currentStep > step.number ? "bg-green-500" : "bg-gray-200"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="space-y-2">
                <Label htmlFor="reraProjectId">
                  RERA Project ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="reraProjectId"
                  placeholder="P5XXXXXXXX"
                  {...register("reraProjectId")}
                  className={cn(errors.reraProjectId && "border-red-500")}
                />
                {errors.reraProjectId && (
                  <p className="text-sm text-red-500">
                    {errors.reraProjectId.message}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Enter Maharashtra RERA ID format: P5 followed by 8 digits
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">
                  Project Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Sunrise Residency Phase 1"
                  {...register("name")}
                  className={cn(errors.name && "border-red-500")}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>
                  Project Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={watch("projectType")}
                  onValueChange={(value: any) => setValue("projectType", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project type" />
                  </SelectTrigger>
                  <SelectContent>
                    {projectTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <span className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          {type.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Location */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">
                  Project Location
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                >
                  {isGettingLocation ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <MapPinned className="h-4 w-4 mr-2" />
                  )}
                  Get Current Location
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="street">
                  Street Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="street"
                  placeholder="Plot No, Building Name, Street"
                  {...register("street")}
                  className={cn(errors.street && "border-red-500")}
                />
                {errors.street && (
                  <p className="text-sm text-red-500">
                    {errors.street.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">
                    City <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="city"
                    placeholder="e.g., Mumbai"
                    {...register("city")}
                    className={cn(errors.city && "border-red-500")}
                  />
                </div>

                <div className="space-y-2">
                  <Label>State</Label>
                  <Select
                    value={watch("state")}
                    onValueChange={(value) => setValue("state", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {indianStates.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pincode">
                  PIN Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="pincode"
                  placeholder="400001"
                  maxLength={6}
                  {...register("pincode")}
                  className={cn(errors.pincode && "border-red-500")}
                />
                {errors.pincode && (
                  <p className="text-sm text-red-500">
                    {errors.pincode.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Project Details */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="totalUnits">
                    <Users className="h-4 w-4 inline mr-1" />
                    Total Units <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="totalUnits"
                    type="number"
                    placeholder="e.g., 120"
                    {...register("totalUnits", { valueAsNumber: true })}
                    className={cn(errors.totalUnits && "border-red-500")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="totalAreaSqft">
                    Total Area (sq ft) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="totalAreaSqft"
                    type="number"
                    placeholder="e.g., 150000"
                    {...register("totalAreaSqft", { valueAsNumber: true })}
                    className={cn(errors.totalAreaSqft && "border-red-500")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Start Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    {...register("startDate")}
                    className={cn(errors.startDate && "border-red-500")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedCompletion">
                    Expected Completion <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="expectedCompletion"
                    type="date"
                    {...register("expectedCompletion")}
                    className={cn(errors.expectedCompletion && "border-red-500")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sanctionedPlanNumber">
                  Sanctioned Plan Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sanctionedPlanNumber"
                  placeholder="e.g., TP/1234/2024"
                  {...register("sanctionedPlanNumber")}
                  className={cn(errors.sanctionedPlanNumber && "border-red-500")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="commencementCertificateNo">
                  Commencement Certificate No. (if obtained)
                </Label>
                <Input
                  id="commencementCertificateNo"
                  placeholder="e.g., CC/5678/2024"
                  {...register("commencementCertificateNo")}
                />
              </div>
            </div>
          )}

          {/* Step 4: Escrow Account */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                  <Landmark className="h-4 w-4" />
                  RERA Escrow Account Requirement
                </h4>
                <p className="text-xs text-amber-700 mt-1">
                  As per RERA, 70% of collections must be deposited in this
                  account and used only for construction and land cost.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="escrowBankName">
                  Bank Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="escrowBankName"
                  placeholder="e.g., State Bank of India"
                  {...register("escrowBankName")}
                  className={cn(errors.escrowBankName && "border-red-500")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="escrowAccountNumber">
                    Account Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="escrowAccountNumber"
                    placeholder="Enter account number"
                    {...register("escrowAccountNumber")}
                    className={cn(errors.escrowAccountNumber && "border-red-500")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="escrowIfscCode">
                    IFSC Code <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="escrowIfscCode"
                    placeholder="SBIN0001234"
                    {...register("escrowIfscCode")}
                    className={cn(errors.escrowIfscCode && "border-red-500")}
                  />
                  {errors.escrowIfscCode && (
                    <p className="text-xs text-red-500">
                      Format: 4 letters + 0 + 6 alphanumeric
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="escrowBranch">
                  Branch Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="escrowBranch"
                  placeholder="e.g., Andheri West"
                  {...register("escrowBranch")}
                  className={cn(errors.escrowBranch && "border-red-500")}
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1 || createProjectMutation.isPending}
            >
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button type="button" onClick={nextStep}>
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={createProjectMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {createProjectMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Project...
                  </>
                ) : (
                  "Create Project"
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
