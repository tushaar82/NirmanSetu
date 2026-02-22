import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Search, Building2, Phone, Mail, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface Contractor {
  id: string;
  name: string;
  type: string;
  contactPerson: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  projects: number;
}

const mockContractors: Contractor[] = [
  {
    id: 'CON-001',
    name: 'ABC Construction Pvt Ltd',
    type: 'Civil Contractor',
    contactPerson: 'Rajesh Sharma',
    phone: '+91 98765 43210',
    email: 'rajesh@abcconstruction.com',
    status: 'active',
    projects: 3,
  },
  {
    id: 'CON-002',
    name: 'XYZ Electrical Services',
    type: 'Electrical Contractor',
    contactPerson: 'Priya Patel',
    phone: '+91 98765 43211',
    email: 'priya@xyzelectrical.com',
    status: 'active',
    projects: 2,
  },
  {
    id: 'CON-003',
    name: 'Premier Plumbing Solutions',
    type: 'Plumbing Contractor',
    contactPerson: 'Amit Kumar',
    phone: '+91 98765 43212',
    email: 'amit@premierplumbing.com',
    status: 'inactive',
    projects: 0,
  },
  {
    id: 'CON-004',
    name: 'SafeHaven Safety Systems',
    type: 'Safety Equipment',
    contactPerson: 'Sunita Devi',
    phone: '+91 98765 43213',
    email: 'sunita@safehaven.com',
    status: 'active',
    projects: 1,
  },
];

export function ContractorsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredContractors = mockContractors.filter(
    (contractor) =>
      contractor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contractor.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddContractor = () => {
    toast.success('Contractor added successfully');
    setIsDialogOpen(false);
  };

  return (
    <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Contractors</h1>
            <p className="text-slate-500 mt-1">
              Manage contractors and vendors
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Contractor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Contractor</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Name</label>
                  <Input placeholder="Enter company name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Contractor Type</label>
                  <Input placeholder="e.g., Civil, Electrical, Plumbing" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Contact Person</label>
                    <Input placeholder="Name" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input placeholder="Phone number" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input type="email" placeholder="Email address" />
                </div>
                <Button onClick={handleAddContractor} className="w-full">
                  Add Contractor
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Contractors</p>
                  <p className="text-2xl font-bold">24</p>
                </div>
                <div className="p-3 bg-slate-100 rounded-lg">
                  <Building2 className="w-5 h-5 text-slate-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Active</p>
                  <p className="text-2xl font-bold text-emerald-600">18</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                  <Building2 className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">On Projects</p>
                  <p className="text-2xl font-bold text-blue-600">12</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Pending Review</p>
                  <p className="text-2xl font-bold text-amber-600">3</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg">
                  <FileText className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search contractors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contractors Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Contractors</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Projects</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContractors.map((contractor) => (
                  <TableRow key={contractor.id}>
                    <TableCell className="font-medium">{contractor.id}</TableCell>
                    <TableCell>{contractor.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{contractor.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {contractor.phone}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <Mail className="w-3 h-3" />
                          {contractor.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          contractor.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-800'
                        }
                      >
                        {contractor.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{contractor.projects}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
    </div>
  );
}
