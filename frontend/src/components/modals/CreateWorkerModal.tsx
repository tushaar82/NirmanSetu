import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  HardHat,
  User,
  Landmark,
  Camera,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Check,
  FileText,
  Shield,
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
import { workersApi } from "@/api";
import { cn } from "@/lib/utils";

// Validation schemas
const workerSchema = z.object({
  // Personal Details
  name: z.string().min(2, "Name must be at least 2 characters"),
  fatherName: z.string().min(2, "Father/Spouse name is required"),
  dateOfBirth: z.string(),
  gender: z.enum(["male", "female", "other"]),
  category: z.enum(["skilled", "semi_skilled", "unskilled", "supervisory"]),
  designation: z.string().min(2, "Designation is required"),

  // Identification
  aadhaarNumber: z.string().regex(/^\d{12}$/, "Aadhaar must be 12 digits"),
  panNumber: z.string().regex(/^[A-Z]{5}\d{4}[A-Z]{1}$/, "Invalid PAN format"),

  // Contact
  phone: z.string().regex(/^\d{10}$/, "Phone must be 10 digits"),
  address: z.string().min(10, "Complete address is required"),
  state: z.string(),
  pincode: z.string().regex(/^\d{6}$/, "Invalid PIN code"),

  // Bank Details
  bankAccountNumber: z.string().min(9, "Account number is required"),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  bankName: z.string().min(2, "Bank name is required"),
  branchName: z.string().min(2, "Branch name is required"),
  accountHolderName: z.string().min(2, "Account holder name is required"),

  // Employment
  contractorId: z.string().min(1, "Contractor selection is required"),
  projectId: z.string().min(1, "Project assignment is required"),
  dateOfJoining: z.string(),
  wagesPerDay: z.number().min(1, "Wages must be greater than 0"),

  // Compliance Numbers
  uanNumber: z.string().optional(),
  esiNumber: z.string().optional(),
  bocwNumber: z.string().optional(),
});

type WorkerFormData = z.infer<typeof workerSchema>;

interface CreateWorkerModalProps {
  isOpen: boolean;
  onClose: () => void;
  contractors: { id: string; name: string }[];
  projects: { id: string; name: string }[];
}

const categories = [
  { value: "skilled", label: "Skilled", wageRange: "₹600-1200/day" },
  { value: "semi_skilled", label: "Semi-Skilled", wageRange: "₹400-600/day" },
  { value: "unskilled", label: "Unskilled", wageRange: "₹350-450/day" },
  { value: "supervisory", label: "Supervisory", wageRange: "₹800-2000/day" },
];

const designations = [
  "Mason",
  "Carpenter",
  "Electrician",
  "Plumber",
  "Painter",
  "Welder",
  "Helper",
  "Bar Bender",
  "Shuttering Carpenter",
  "Site Supervisor",
  "Foreman",
  "Operator (JCB)",
  "Operator (Crane)",
  "Security Guard",
  "Cleaner",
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
  "Bihar",
  "Madhya Pradesh",
  "Odisha",
];

export function CreateWorkerModal({
  isOpen,
  onClose,
  contractors,
  projects,
}: CreateWorkerModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<WorkerFormData>({
    resolver: zodResolver(workerSchema),
    defaultValues: {
      gender: "male",
      category: "unskilled",
      state: "Maharashtra",
    },
  });

  const createWorkerMutation = useMutation({
    mutationFn: workersApi.createWorker,
    onSuccess: () => {
      toast.success("Worker registered successfully!");
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      reset();
      setCurrentStep(1);
      setCapturedPhoto(null);
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to register worker");
    },
  });

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error("Unable to access camera");
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d")?.drawImage(video, 0, 0);
      const photo = canvas.toDataURL("image/jpeg");
      setCapturedPhoto(photo);

      // Stop camera
      const stream = video.srcObject as MediaStream;
      stream?.getTracks().forEach((track) => track.stop());
      setIsCapturing(false);
    }
  };

  const onSubmit = async (data: WorkerFormData) => {
    const workerData = {
      name: data.name,
      fatherName: data.fatherName,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      category: data.category,
      designation: data.designation,
      contractorId: data.contractorId,
      projectId: data.projectId,
      dateOfJoining: data.dateOfJoining,
      aadhaarMask: `XXXX-XXXX-${data.aadhaarNumber.slice(-4)}`,
      bankAccount: {
        accountNumber: data.bankAccountNumber,
        ifscCode: data.ifscCode,
        bankName: data.bankName,
        branchName: data.branchName,
        accountHolderName: data.accountHolderName,
      },
      uanNumber: data.uanNumber || undefined,
      esiNumber: data.esiNumber || undefined,
      bocwRegistration: data.bocwNumber || undefined,
      photoUrl: capturedPhoto || undefined,
      status: "active",
    };

    createWorkerMutation.mutate(workerData as any);
  };

  const handleClose = () => {
    if (!createWorkerMutation.isPending) {
      reset();
      setCurrentStep(1);
      setCapturedPhoto(null);
      onClose();
    }
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 5));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const steps = [
    { number: 1, title: "Personal", icon: User },
    { number: 2, title: "ID & Contact", icon: FileText },
    { number: 3, title: "Bank", icon: Landmark },
    { number: 4, title: "Employment", icon: Shield },
    { number: 5, title: "Photo", icon: Camera },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <HardHat className="h-5 w-5 text-emerald-600" />
            Register New Worker
          </DialogTitle>
          <DialogDescription>
            Add worker details as per CLRA compliance requirements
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
                    ? "bg-emerald-50 text-emerald-700"
                    : currentStep > step.number
                    ? "text-green-600"
                    : "text-gray-400"
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                    currentStep === step.number
                      ? "bg-emerald-600 text-white"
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          {/* Step 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="As per Aadhaar"
                    {...register("name")}
                    className={cn(errors.name && "border-red-500")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherName">
                    Father/Spouse Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fatherName"
                    placeholder="Father's or Husband's Name"
                    {...register("fatherName")}
                    className={cn(errors.fatherName && "border-red-500")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">
                    Date of Birth <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    {...register("dateOfBirth")}
                    className={cn(errors.dateOfBirth && "border-red-500")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select
                    value={watch("gender")}
                    onValueChange={(value: any) => setValue("gender", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={watch("category")}
                    onValueChange={(value: any) => setValue("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label} ({cat.wageRange})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Designation</Label>
                  <Select
                    value={watch("designation")}
                    onValueChange={(value) => setValue("designation", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select designation" />
                    </SelectTrigger>
                    <SelectContent>
                      {designations.map((desig) => (
                        <SelectItem key={desig} value={desig}>
                          {desig}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: ID & Contact */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="aadhaarNumber">
                    Aadhaar Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="aadhaarNumber"
                    placeholder="12 digit Aadhaar"
                    maxLength={12}
                    {...register("aadhaarNumber")}
                    className={cn(errors.aadhaarNumber && "border-red-500")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="panNumber">
                    PAN Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="panNumber"
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    {...register("panNumber")}
                    className={cn(errors.panNumber && "border-red-500")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">
                  Mobile Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  placeholder="10 digit mobile number"
                  maxLength={10}
                  {...register("phone")}
                  className={cn(errors.phone && "border-red-500")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">
                  Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="address"
                  placeholder="House No, Street, Village/Area"
                  {...register("address")}
                  className={cn(errors.address && "border-red-500")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                <div className="space-y-2">
                  <Label htmlFor="pincode">PIN Code</Label>
                  <Input
                    id="pincode"
                    placeholder="6 digit PIN"
                    maxLength={6}
                    {...register("pincode")}
                    className={cn(errors.pincode && "border-red-500")}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Bank Details */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-blue-700">
                  Bank account details are mandatory for wage payment as per
                  Payment of Wages Act. All wages must be transferred to bank
                  account.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    placeholder="e.g., SBI"
                    {...register("bankName")}
                    className={cn(errors.bankName && "border-red-500")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branchName">Branch Name</Label>
                  <Input
                    id="branchName"
                    placeholder="e.g., Andheri"
                    {...register("branchName")}
                    className={cn(errors.branchName && "border-red-500")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountHolderName">Account Holder Name</Label>
                <Input
                  id="accountHolderName"
                  placeholder="Name as per bank records"
                  {...register("accountHolderName")}
                  className={cn(errors.accountHolderName && "border-red-500")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankAccountNumber">Account Number</Label>
                  <Input
                    id="bankAccountNumber"
                    placeholder="Account number"
                    {...register("bankAccountNumber")}
                    className={cn(errors.bankAccountNumber && "border-red-500")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    placeholder="SBIN0001234"
                    maxLength={11}
                    {...register("ifscCode")}
                    className={cn(errors.ifscCode && "border-red-500")}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Employment Details */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 gap-4">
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
                  {errors.projectId && (
                    <p className="text-xs text-red-500">
                      Project is required
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Contractor</Label>
                  <Select
                    value={watch("contractorId")}
                    onValueChange={(value) => setValue("contractorId", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select contractor" />
                    </SelectTrigger>
                    <SelectContent>
                      {contractors.map((contractor) => (
                        <SelectItem key={contractor.id} value={contractor.id}>
                          {contractor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.contractorId && (
                    <p className="text-xs text-red-500">
                      Contractor is required
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfJoining">Date of Joining</Label>
                  <Input
                    id="dateOfJoining"
                    type="date"
                    {...register("dateOfJoining")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wagesPerDay">Daily Wages (₹)</Label>
                  <Input
                    id="wagesPerDay"
                    type="number"
                    placeholder="e.g., 500"
                    {...register("wagesPerDay", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Social Security Numbers (if available)
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="uanNumber" className="text-xs">
                      UAN (PF)
                    </Label>
                    <Input
                      id="uanNumber"
                      placeholder="12 digits"
                      {...register("uanNumber")}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="esiNumber" className="text-xs">
                      ESI Number
                    </Label>
                    <Input
                      id="esiNumber"
                      placeholder="17 digits"
                      {...register("esiNumber")}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="bocwNumber" className="text-xs">
                      BOCW ID
                    </Label>
                    <Input
                      id="bocwNumber"
                      placeholder="BOCW ID"
                      {...register("bocwNumber")}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Photo Capture */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center">
                <h3 className="text-sm font-medium text-gray-700 mb-4">
                  Capture Worker Photo
                </h3>

                {!capturedPhoto && !isCapturing && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                    <Camera className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-sm text-gray-500 mb-4">
                      Take a clear photo of the worker for ID card and records
                    </p>
                    <Button type="button" onClick={startCamera}>
                      <Camera className="h-4 w-4 mr-2" />
                      Open Camera
                    </Button>
                  </div>
                )}

                {isCapturing && (
                  <div className="space-y-4">
                    <div className="relative rounded-lg overflow-hidden bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-64 object-cover"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                    </div>
                    <Button type="button" onClick={capturePhoto}>
                      <Camera className="h-4 w-4 mr-2" />
                      Capture Photo
                    </Button>
                  </div>
                )}

                {capturedPhoto && (
                  <div className="space-y-4">
                    <img
                      src={capturedPhoto}
                      alt="Captured"
                      className="w-48 h-48 mx-auto rounded-lg object-cover border"
                    />
                    <div className="flex justify-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setCapturedPhoto(null);
                          startCamera();
                        }}
                      >
                        Retake
                      </Button>
                      <Button
                        type="button"
                        variant="default"
                        onClick={() => toast.success("Photo saved")}
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Use This Photo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1 || createWorkerMutation.isPending}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>

            {currentStep < 5 ? (
              <Button type="button" onClick={nextStep}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={createWorkerMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {createWorkerMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  "Register Worker"
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
