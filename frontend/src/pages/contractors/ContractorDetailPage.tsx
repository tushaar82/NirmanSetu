import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Building2,
  Phone,
  FileText,
  Upload,
  Camera,
  AlertCircle,
  Clock,
  AlertTriangle,
  Download,
  Eye,
  Trash2,
  Calendar,
  IndianRupee,
  HardHat,
  Shield,
  Image as ImageIcon,
  MoreVertical,
  Edit2,
  Plus,
  ExternalLink,
  Award,
  ClipboardCheck,
  Wallet,
  Briefcase,
} from "lucide-react";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Document Types for Contractors
type DocumentType = 
  | "registration_certificate"    // Company Registration
  | "gst_certificate"             // GST Registration
  | "pan_card"                    // PAN Card
  | "msme_certificate"            // MSME Registration
  | "iso_certificate"             // ISO Certification
  | "labour_license"              // Labour Department License
  | "contractor_license"          // Contractor License
  | "safety_certification"        // Safety Training Certificate
  | "insurance_policy"            // Workmen Compensation Insurance
  | "bank_guarantee"              // Bank Guarantee/BG
  | "emd_receipt"                 // EMD Receipt
  | "work_sample"                 // Past Work Photos
  | "safety_violation"            // Safety Violation Reports
  | "quality_report";             // Quality Inspection Reports

interface ContractorDocument {
  id: string;
  type: DocumentType;
  name: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  status: "active" | "expired" | "pending_verification";
  expiryDate?: string;
  notes?: string;
}

interface WorkPhoto {
  id: string;
  projectId: string;
  projectName: string;
  photoUrl: string;
  caption: string;
  takenAt: string;
  category: "progress" | "quality_check" | "safety" | "milestone" | "issue";
}

interface SafetyIncident {
  id: string;
  date: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "resolved" | "under_review";
  actionTaken?: string;
  photos?: string[];
}

interface PaymentHistory {
  id: string;
  date: string;
  amount: number;
  description: string;
  status: "paid" | "pending" | "disputed";
  invoiceNumber: string;
  tdsDeducted: number;
  netAmount: number;
}

interface Contractor {
  id: string;
  companyName: string;
  registrationNumber: string;
  gstNumber: string;
  panNumber: string;
  msmeNumber?: string;
  contactPerson: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  bankDetails: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    branch: string;
  };
  workCategories: string[];
  establishedYear: number;
  employeeCount: number;
  annualTurnover: number;
  blacklisted: boolean;
  blacklistReason?: string;
  complianceScore: number;
  documents: ContractorDocument[];
  workPhotos: WorkPhoto[];
  safetyIncidents: SafetyIncident[];
  paymentHistory: PaymentHistory[];
  projects: {
    id: string;
    name: string;
    status: "active" | "completed" | "on_hold";
    contractValue: number;
    startDate: string;
    endDate?: string;
  }[];
}

// Mock Contractor Data
const MOCK_CONTRACTOR: Contractor = {
  id: "C001",
  companyName: "M/s. Sharma Construction Pvt. Ltd.",
  registrationNumber: "U45203MH2015PTC123456",
  gstNumber: "27AABCS1234C1ZX",
  panNumber: "AABCS1234C",
  msmeNumber: "UDYAM-MH-12-0012345",
  contactPerson: "Rajesh Sharma",
  email: "rajesh@sharmaconstructions.com",
  phone: "+91 98765 43210",
  alternatePhone: "+91 98765 43211",
  address: {
    street: "Plot No. 123, Sector 15, CBD Belapur",
    city: "Navi Mumbai",
    state: "Maharashtra",
    pincode: "400614",
  },
  bankDetails: {
    accountName: "Sharma Construction Pvt. Ltd.",
    accountNumber: "123456789012",
    bankName: "State Bank of India",
    ifscCode: "SBIN0001234",
    branch: "CBD Belapur Branch",
  },
  workCategories: ["Civil Works", "Plumbing", "Electrical", "Finishing"],
  establishedYear: 2010,
  employeeCount: 150,
  annualTurnover: 25000000,
  blacklisted: false,
  complianceScore: 85,
  documents: [
    {
      id: "D001",
      type: "gst_certificate",
      name: "GST Registration Certificate.pdf",
      fileUrl: "/docs/gst_cert.pdf",
      fileSize: 1024000,
      uploadedAt: "2025-01-15T10:00:00Z",
      uploadedBy: "Admin",
      status: "active",
    },
    {
      id: "D002",
      type: "labour_license",
      name: "Labour License 2026.pdf",
      fileUrl: "/docs/labour_license.pdf",
      fileSize: 2048000,
      uploadedAt: "2026-01-01T00:00:00Z",
      uploadedBy: "Compliance Officer",
      status: "active",
      expiryDate: "2026-12-31",
    },
    {
      id: "D003",
      type: "insurance_policy",
      name: "Workmen Compensation Insurance.pdf",
      fileUrl: "/docs/insurance.pdf",
      fileSize: 3072000,
      uploadedAt: "2026-01-01T00:00:00Z",
      uploadedBy: "Compliance Officer",
      status: "active",
      expiryDate: "2026-12-31",
    },
  ],
  workPhotos: [
    {
      id: "P001",
      projectId: "P001",
      projectName: "Sunshine Residency Phase 1",
      photoUrl: "/work/structural_work.jpg",
      caption: "Structural work completion - Block A",
      takenAt: "2026-02-15T14:30:00Z",
      category: "milestone",
    },
    {
      id: "P002",
      projectId: "P001",
      projectName: "Sunshine Residency Phase 1",
      photoUrl: "/work/plumbing_installation.jpg",
      caption: "Plumbing installation - Ground floor",
      takenAt: "2026-02-18T10:00:00Z",
      category: "progress",
    },
  ],
  safetyIncidents: [
    {
      id: "S001",
      date: "2026-01-15",
      description: "Worker not wearing safety helmet",
      severity: "medium",
      status: "resolved",
      actionTaken: "Safety training conducted, penalty imposed",
    },
  ],
  paymentHistory: [
    {
      id: "PAY001",
      date: "2026-02-01",
      amount: 500000,
      description: "Foundation work advance",
      status: "paid",
      invoiceNumber: "INV/SC/2026/001",
      tdsDeducted: 10000,
      netAmount: 490000,
    },
    {
      id: "PAY002",
      date: "2026-02-20",
      amount: 750000,
      description: "Structural work - Phase 1",
      status: "pending",
      invoiceNumber: "INV/SC/2026/002",
      tdsDeducted: 15000,
      netAmount: 735000,
    },
  ],
  projects: [
    {
      id: "P001",
      name: "Sunshine Residency Phase 1",
      status: "active",
      contractValue: 25000000,
      startDate: "2026-01-01",
    },
    {
      id: "P002",
      name: "Green Valley Commercial",
      status: "completed",
      contractValue: 15000000,
      startDate: "2025-06-01",
      endDate: "2025-12-31",
    },
  ],
};

const DOCUMENT_TYPE_LABELS: Record<DocumentType, { label: string; category: string; icon: any }> = {
  registration_certificate: { label: "Company Registration", category: "Legal", icon: Building2 },
  gst_certificate: { label: "GST Certificate", category: "Tax", icon: FileText },
  pan_card: { label: "PAN Card", category: "Tax", icon: FileText },
  msme_certificate: { label: "MSME Certificate", category: "Legal", icon: Award },
  iso_certificate: { label: "ISO Certification", category: "Quality", icon: Award },
  labour_license: { label: "Labour License", category: "Compliance", icon: ClipboardCheck },
  contractor_license: { label: "Contractor License", category: "Compliance", icon: Briefcase },
  safety_certification: { label: "Safety Certificate", category: "Safety", icon: Shield },
  insurance_policy: { label: "Insurance Policy", category: "Safety", icon: Shield },
  bank_guarantee: { label: "Bank Guarantee", category: "Financial", icon: Wallet },
  emd_receipt: { label: "EMD Receipt", category: "Financial", icon: IndianRupee },
  work_sample: { label: "Work Sample", category: "Portfolio", icon: ImageIcon },
  safety_violation: { label: "Safety Violation", category: "Safety", icon: AlertTriangle },
  quality_report: { label: "Quality Report", category: "Quality", icon: ClipboardCheck },
};

const COMPLIANCE_REQUIREMENTS = [
  { type: "gst_certificate", required: true, validForDays: null },
  { type: "labour_license", required: true, validForDays: 365 },
  { type: "insurance_policy", required: true, validForDays: 365 },
  { type: "safety_certification", required: true, validForDays: 365 },
  { type: "pan_card", required: true, validForDays: null },
  { type: "contractor_license", required: false, validForDays: 365 },
];

export function ContractorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState<DocumentType>("gst_certificate");
  const [uploadNotes, setUploadNotes] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedWorkPhoto, setSelectedWorkPhoto] = useState<WorkPhoto | null>(null);

  // Fetch contractor data
  const { data: contractor, isLoading } = useQuery({
    queryKey: ["contractor", id],
    queryFn: async () => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      return MOCK_CONTRACTOR;
    },
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async (_formData: FormData) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return { success: true };
    },
    onSuccess: () => {
      toast.success("Document uploaded successfully!");
      queryClient.invalidateQueries({ queryKey: ["contractor", id] });
      setIsUploadModalOpen(false);
      resetUploadForm();
    },
    onError: () => {
      toast.error("Failed to upload document");
    },
  });

  // Upload photo mutation
  const uploadPhotoMutation = useMutation({
    mutationFn: async (_formData: FormData) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return { success: true };
    },
    onSuccess: () => {
      toast.success("Photo uploaded successfully!");
      queryClient.invalidateQueries({ queryKey: ["contractor", id] });
      setIsPhotoModalOpen(false);
      resetUploadForm();
    },
    onError: () => {
      toast.error("Failed to upload photo");
    },
  });

  const resetUploadForm = () => {
    setSelectedFiles([]);
    setUploadNotes("");
    setExpiryDate("");
    setPreviewImage(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(files);

      // Create preview for images
      if (files[0]?.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result as string);
        };
        reader.readAsDataURL(files[0]);
      }
    }
  };

  const handleUploadSubmit = () => {
    if (selectedFiles.length === 0) {
      toast.error("Please select a file");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("files", file));
    formData.append("type", selectedDocType);
    formData.append("notes", uploadNotes);
    if (expiryDate) formData.append("expiryDate", expiryDate);

    uploadDocumentMutation.mutate(formData);
  };

  const handlePhotoUpload = () => {
    if (selectedFiles.length === 0) {
      toast.error("Please select a photo");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("photos", file));

    uploadPhotoMutation.mutate(formData);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getComplianceStatus = () => {
    if (!contractor) return { score: 0, status: "unknown", missing: [] };

    let score = 100;
    const missing: string[] = [];

    COMPLIANCE_REQUIREMENTS.forEach((req) => {
      const doc = contractor.documents.find((d) => d.type === req.type && d.status === "active");
      if (!doc && req.required) {
        score -= 15;
        missing.push(DOCUMENT_TYPE_LABELS[req.type as DocumentType].label);
      } else if (doc && req.validForDays && doc.expiryDate) {
        const daysUntilExpiry = Math.floor(
          (new Date(doc.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysUntilExpiry < 30) {
          score -= 5;
        }
      }
    });

    // Safety incidents impact
    const openIncidents = contractor.safetyIncidents.filter((i) => i.status === "open").length;
    score -= openIncidents * 10;

    return {
      score: Math.max(0, score),
      status: score >= 80 ? "good" : score >= 60 ? "fair" : "poor",
      missing,
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600" />
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Contractor not found</h2>
        <Button onClick={() => navigate("/contractors")} className="mt-4">
          Back to Contractors
        </Button>
      </div>
    );
  }

  const compliance = getComplianceStatus();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/contractors")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{contractor.companyName}</h1>
              {contractor.blacklisted ? (
                <Badge className="bg-red-100 text-red-700">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Blacklisted
                </Badge>
              ) : (
                <Badge
                  className={cn(
                    compliance.status === "good" && "bg-green-100 text-green-700",
                    compliance.status === "fair" && "bg-yellow-100 text-yellow-700",
                    compliance.status === "poor" && "bg-red-100 text-red-700"
                  )}
                >
                  <Shield className="h-3 w-3 mr-1" />
                  {compliance.score}% Compliant
                </Badge>
              )}
            </div>
            <p className="text-gray-500 flex items-center gap-2 mt-1">
              <Briefcase className="h-4 w-4" />
              {contractor.workCategories.join(" • ")}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsPhotoModalOpen(true)}>
            <Camera className="h-4 w-4 mr-2" />
            Upload Photo
          </Button>
          <Button variant="outline" onClick={() => setIsUploadModalOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Edit2 className="h-4 w-4 mr-2" />
                Edit Details
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Blacklist Contractor
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Compliance Alert */}
      {compliance.missing.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-amber-900">Compliance Issues Detected</h3>
            <p className="text-sm text-amber-700 mt-1">
              Missing required documents: {compliance.missing.join(", ")}
            </p>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 lg:w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="photos">Work Photos</TabsTrigger>
          <TabsTrigger value="safety">Safety</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Registration No.</p>
                    <p className="font-medium">{contractor.registrationNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">GST Number</p>
                    <p className="font-medium">{contractor.gstNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">PAN</p>
                    <p className="font-medium">{contractor.panNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">MSME</p>
                    <p className="font-medium">{contractor.msmeNumber || "N/A"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">
                    {contractor.address.street}, {contractor.address.city},
                    {contractor.address.state} - {contractor.address.pincode}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Contact Person</p>
                  <p className="font-medium">{contractor.contactPerson}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a
                    href={`mailto:${contractor.email}`}
                    className="font-medium text-blue-600 hover:underline flex items-center gap-1"
                  >
                    {contractor.email}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{contractor.phone}</p>
                  {contractor.alternatePhone && (
                    <p className="text-sm text-gray-500">Alt: {contractor.alternatePhone}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Bank Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Bank Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Account Name</p>
                  <p className="font-medium">{contractor.bankDetails.accountName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Account Number</p>
                  <p className="font-medium">{contractor.bankDetails.accountNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">IFSC Code</p>
                  <p className="font-medium">{contractor.bankDetails.ifscCode}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bank & Branch</p>
                  <p className="font-medium">
                    {contractor.bankDetails.bankName}, {contractor.bankDetails.branch}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Projects */}
          <Card>
            <CardHeader>
              <CardTitle>Project Assignments</CardTitle>
              <CardDescription>Projects currently assigned to this contractor</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {contractor.projects.map((project) => (
                  <div
                    key={project.id}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium">{project.name}</h4>
                      <Badge
                        variant={project.status === "active" ? "default" : "secondary"}
                      >
                        {project.status}
                      </Badge>
                    </div>
                    <p className="text-lg font-semibold text-amber-600 mt-2">
                      {formatCurrency(project.contractValue)}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(project.startDate).toLocaleDateString("en-IN")}
                      {project.endDate && ` - ${new Date(project.endDate).toLocaleDateString("en-IN")}`}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Documents & Certificates</CardTitle>
                <CardDescription>
                  All compliance documents and certificates
                </CardDescription>
              </div>
              <Button onClick={() => setIsUploadModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contractor.documents.map((doc) => {
                  const docInfo = DOCUMENT_TYPE_LABELS[doc.type as DocumentType];
                  const Icon = docInfo.icon;
                  const isExpiringSoon =
                    doc.expiryDate &&
                    new Date(doc.expiryDate).getTime() - new Date().getTime() <
                      30 * 24 * 60 * 60 * 1000;

                  return (
                    <div
                      key={doc.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{docInfo.label}</p>
                          <Badge variant="outline" className="text-xs">
                            {docInfo.category}
                          </Badge>
                          {isExpiringSoon && (
                            <Badge className="bg-red-100 text-red-700 text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              Expiring Soon
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {doc.name} • {formatFileSize(doc.fileSize)}
                        </p>
                        {doc.expiryDate && (
                          <p className="text-xs text-gray-400">
                            Valid until: {new Date(doc.expiryDate).toLocaleDateString("en-IN")}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Work Photos Tab */}
        <TabsContent value="photos" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Work Photos</CardTitle>
                <CardDescription>
                  Photo documentation of completed work
                </CardDescription>
              </div>
              <Button onClick={() => setIsPhotoModalOpen(true)}>
                <Camera className="h-4 w-4 mr-2" />
                Upload Photo
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {contractor.workPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative aspect-square rounded-lg overflow-hidden border cursor-pointer"
                    onClick={() => setSelectedWorkPhoto(photo)}
                  >
                    <img
                      src={photo.photoUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                        <p className="text-sm font-medium truncate">{photo.caption}</p>
                        <p className="text-xs opacity-75">{photo.projectName}</p>
                      </div>
                    </div>
                    <Badge
                      className="absolute top-2 right-2"
                      variant={photo.category === "issue" ? "destructive" : "secondary"}
                    >
                      {photo.category}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Safety Tab */}
        <TabsContent value="safety" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardHat className="h-5 w-5" />
                Safety Incidents
              </CardTitle>
              <CardDescription>
                Record of safety violations and incidents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contractor.safetyIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="border rounded-lg p-4 flex items-start gap-4"
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        incident.severity === "critical" && "bg-red-100",
                        incident.severity === "high" && "bg-orange-100",
                        incident.severity === "medium" && "bg-yellow-100",
                        incident.severity === "low" && "bg-green-100"
                      )}
                    >
                      <AlertTriangle
                        className={cn(
                          "h-5 w-5",
                          incident.severity === "critical" && "text-red-600",
                          incident.severity === "high" && "text-orange-600",
                          incident.severity === "medium" && "text-yellow-600",
                          incident.severity === "low" && "text-green-600"
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{incident.description}</p>
                        <Badge
                          className={cn(
                            incident.status === "open" && "bg-red-100 text-red-700",
                            incident.status === "resolved" && "bg-green-100 text-green-700",
                            incident.status === "under_review" && "bg-yellow-100 text-yellow-700"
                          )}
                        >
                          {incident.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        Date: {new Date(incident.date).toLocaleDateString("en-IN")}
                      </p>
                      {incident.actionTaken && (
                        <p className="text-sm text-green-600 mt-2">
                          Action: {incident.actionTaken}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="uppercase">
                      {incident.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5" />
                Payment History
              </CardTitle>
              <CardDescription>
                Track all payments and outstanding dues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contractor.paymentHistory.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center",
                          payment.status === "paid" && "bg-green-100",
                          payment.status === "pending" && "bg-yellow-100",
                          payment.status === "disputed" && "bg-red-100"
                        )}
                      >
                        <IndianRupee
                          className={cn(
                            "h-5 w-5",
                            payment.status === "paid" && "text-green-600",
                            payment.status === "pending" && "text-yellow-600",
                            payment.status === "disputed" && "text-red-600"
                          )}
                        />
                      </div>
                      <div>
                        <p className="font-medium">{payment.description}</p>
                        <p className="text-sm text-gray-500">
                          Invoice: {payment.invoiceNumber} •{" "}
                          {new Date(payment.date).toLocaleDateString("en-IN")}
                        </p>
                        <p className="text-xs text-gray-400">
                          TDS: {formatCurrency(payment.tdsDeducted)} • Net: {formatCurrency(payment.netAmount)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">{formatCurrency(payment.amount)}</p>
                      <Badge
                        className={cn(
                          payment.status === "paid" && "bg-green-100 text-green-700",
                          payment.status === "pending" && "bg-yellow-100 text-yellow-700",
                          payment.status === "disputed" && "bg-red-100 text-red-700"
                        )}
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upload Document Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>
              Upload compliance documents for this contractor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select value={selectedDocType} onValueChange={(v) => setSelectedDocType(v as DocumentType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, info]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <info.icon className="h-4 w-4" />
                        {info.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Expiry Date (if applicable)</Label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={uploadNotes}
                onChange={(e) => setUploadNotes(e.target.value)}
                placeholder="Add any relevant notes..."
              />
            </div>

            <div
              className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="max-h-48 mx-auto rounded"
                />
              ) : (
                <>
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Click to select file</p>
                  <p className="text-xs text-gray-400">PDF, JPG, PNG up to 10MB</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
              />
            </div>

            {selectedFiles.length > 0 && (
              <p className="text-sm text-gray-600">
                Selected: {selectedFiles[0].name} ({formatFileSize(selectedFiles[0].size)})
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUploadSubmit}
              disabled={uploadDocumentMutation.isPending || selectedFiles.length === 0}
            >
              {uploadDocumentMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Photo Modal */}
      <Dialog open={isPhotoModalOpen} onOpenChange={setIsPhotoModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Work Photo</DialogTitle>
            <DialogDescription>
              Upload photos of completed work or site progress
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div
              className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50"
              onClick={() => photoInputRef.current?.click()}
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="max-h-48 mx-auto rounded"
                />
              ) : (
                <>
                  <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Click to select photo</p>
                  <p className="text-xs text-gray-400">JPG, PNG up to 10MB</p>
                </>
              )}
              <input
                ref={photoInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
              />
            </div>

            <div className="space-y-2">
              <Label>Caption</Label>
              <Textarea
                value={uploadNotes}
                onChange={(e) => setUploadNotes(e.target.value)}
                placeholder="Describe the work shown in this photo..."
              />
            </div>

            {selectedFiles.length > 0 && (
              <p className="text-sm text-gray-600">
                Selected: {selectedFiles[0].name} ({formatFileSize(selectedFiles[0].size)})
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPhotoModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handlePhotoUpload}
              disabled={uploadPhotoMutation.isPending || selectedFiles.length === 0}
            >
              {uploadPhotoMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4 mr-2" />
                  Upload Photo
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Photo Preview Modal */}
      <Dialog open={!!selectedWorkPhoto} onOpenChange={() => setSelectedWorkPhoto(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedWorkPhoto?.caption}</DialogTitle>
            <DialogDescription>
              {selectedWorkPhoto?.projectName} •{" "}
              {selectedWorkPhoto && new Date(selectedWorkPhoto.takenAt).toLocaleDateString("en-IN")}
            </DialogDescription>
          </DialogHeader>
          {selectedWorkPhoto && (
            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={selectedWorkPhoto.photoUrl}
                alt={selectedWorkPhoto.caption}
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
