import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Building2,
  Search,
  Plus,
  MapPin,
  Calendar,
  Users,
  Wallet,
  MoreHorizontal,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import { CreateProjectModal } from '@/components/modals';

interface Project {
  id: string;
  name: string;
  reraNumber: string;
  location: string;
  startDate: string;
  expectedCompletion: string;
  progress: number;
  status: 'active' | 'completed' | 'on_hold' | 'delayed';
  totalWorkers: number;
  budget: number;
  spent: number;
  manager: string;
}

const initialProjects: Project[] = [
  {
    id: '1',
    name: 'Sunrise Residency Phase 1',
    reraNumber: 'P52100012345',
    location: 'Kharadi, Pune',
    startDate: '2025-03-15',
    expectedCompletion: '2027-06-30',
    progress: 65,
    status: 'active',
    totalWorkers: 145,
    budget: 250000000,
    spent: 162500000,
    manager: 'Rajesh Kumar',
  },
  {
    id: '2',
    name: 'Green Valley Apartments',
    reraNumber: 'P52100023456',
    location: 'Baner, Pune',
    startDate: '2025-01-10',
    expectedCompletion: '2027-12-31',
    progress: 40,
    status: 'active',
    totalWorkers: 98,
    budget: 180000000,
    spent: 72000000,
    manager: 'Priya Patel',
  },
  {
    id: '3',
    name: 'Metro Heights Commercial',
    reraNumber: 'P52100034567',
    location: 'Hinjewadi, Pune',
    startDate: '2024-08-20',
    expectedCompletion: '2026-09-15',
    progress: 85,
    status: 'active',
    totalWorkers: 210,
    budget: 450000000,
    spent: 382500000,
    manager: 'Suresh Verma',
  },
  {
    id: '4',
    name: 'River View Villas',
    reraNumber: 'P52100045678',
    location: 'Koregaon Park, Pune',
    startDate: '2024-05-01',
    expectedCompletion: '2026-08-30',
    progress: 100,
    status: 'completed',
    totalWorkers: 0,
    budget: 120000000,
    spent: 118000000,
    manager: 'Anita Desai',
  },
  {
    id: '5',
    name: 'Tech Park Tower B',
    reraNumber: 'P52100056789',
    location: 'Magarpatta, Pune',
    startDate: '2025-06-01',
    expectedCompletion: '2028-03-31',
    progress: 15,
    status: 'on_hold',
    totalWorkers: 45,
    budget: 320000000,
    spent: 48000000,
    manager: 'Vikram Rao',
  },
  {
    id: '6',
    name: 'Garden City Phase 2',
    reraNumber: 'P52100067890',
    location: 'Wagholi, Pune',
    startDate: '2024-11-15',
    expectedCompletion: '2027-01-31',
    progress: 55,
    status: 'delayed',
    totalWorkers: 120,
    budget: 200000000,
    spent: 110000000,
    manager: 'Meera Iyer',
  },
];

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  active: {
    label: 'Active',
    color: 'bg-green-100 text-green-800',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  completed: {
    label: 'Completed',
    color: 'bg-blue-100 text-blue-800',
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  on_hold: {
    label: 'On Hold',
    color: 'bg-amber-100 text-amber-800',
    icon: <Clock className="w-4 h-4" />,
  },
  delayed: {
    label: 'Delayed',
    color: 'bg-red-100 text-red-800',
    icon: <AlertCircle className="w-4 h-4" />,
  },
};

export function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.reraNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const totalBudget = projects.reduce((acc, p) => acc + p.budget, 0);

  const handleViewProject = (projectId: string) => {
    navigate(`/health`);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (project: Project) => {
    setSelectedProject(project);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedProject) {
      setProjects(projects.filter((p) => p.id !== selectedProject.id));
      setIsDeleteDialogOpen(false);
      setSelectedProject(null);
    }
  };

  const handleSaveEdit = () => {
    if (selectedProject) {
      setProjects(projects.map((p) => (p.id === selectedProject.id ? selectedProject : p)));
      setIsEditModalOpen(false);
      setSelectedProject(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleAddProject = () => {
    setIsCreateModalOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-6 h-6" />
            Projects
          </h1>
          <p className="text-slate-500 mt-1">
            Manage and monitor all construction projects
          </p>
        </div>
        <Button onClick={handleAddProject}>
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Projects</p>
                <p className="text-2xl font-bold">{projects.length}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active</p>
                <p className="text-2xl font-bold">{activeProjects}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Budget</p>
                <p className="text-2xl font-bold">
                  ₹{(totalBudget / 10000000).toFixed(1)}Cr
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Wallet className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold">{completedProjects}</p>
              </div>
              <div className="p-2 bg-cyan-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-cyan-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search projects by name, RERA number, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
                <SelectItem value="delayed">Delayed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Details</TableHead>
                <TableHead>Timeline</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Workers</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900">{project.name}</p>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <FileText className="w-3 h-3" />
                        {project.reraNumber}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <MapPin className="w-3 h-3" />
                        {project.location}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">
                          {formatDate(project.startDate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">
                          {formatDate(project.expectedCompletion)}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2 w-32">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">
                        {project.totalWorkers > 0 ? project.totalWorkers : '-'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-900">
                        {formatCurrency(project.spent)}
                      </p>
                      <p className="text-xs text-slate-500">
                        of {formatCurrency(project.budget)}
                      </p>
                      <Progress
                        value={(project.spent / project.budget) * 100}
                        className="h-1.5 w-24"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={statusConfig[project.status].color}
                    >
                      <span className="flex items-center gap-1">
                        {statusConfig[project.status].icon}
                        {statusConfig[project.status].label}
                      </span>
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewProject(project.id)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditProject(project)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteClick(project)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* Edit Project Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update the project details below.
            </DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  value={selectedProject.name}
                  onChange={(e) =>
                    setSelectedProject({ ...selectedProject, name: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={selectedProject.location}
                  onChange={(e) =>
                    setSelectedProject({ ...selectedProject, location: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="manager">Project Manager</Label>
                <Input
                  id="manager"
                  value={selectedProject.manager}
                  onChange={(e) =>
                    setSelectedProject({ ...selectedProject, manager: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={selectedProject.status}
                  onValueChange={(value) =>
                    setSelectedProject({
                      ...selectedProject,
                      status: value as Project['status'],
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                    <SelectItem value="delayed">Delayed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedProject?.name}</strong>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
