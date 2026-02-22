import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Folder,
  FileText,
  Image,
  FileSpreadsheet,
  File,
  Upload,
  Search,
  Grid3X3,
  List,
  MoreVertical,
  Download,
  Trash2,
  Share2,
  Clock,
  Filter,
  Workflow,
} from 'lucide-react';
import { DocumentApprovalWorkflow } from '@/components/documents';

// Mock document data
const mockFolders = [
  { id: '1', name: 'RERA Filings', count: 24, color: 'bg-blue-100 text-blue-600' },
  { id: '2', name: 'Labour Registers', count: 18, color: 'bg-green-100 text-green-600' },
  { id: '3', name: 'Financial Documents', count: 45, color: 'bg-purple-100 text-purple-600' },
  { id: '4', name: 'Project Photos', count: 156, color: 'bg-amber-100 text-amber-600' },
  { id: '5', name: 'Contracts', count: 12, color: 'bg-red-100 text-red-600' },
  { id: '6', name: 'Compliance Certificates', count: 8, color: 'bg-teal-100 text-teal-600' },
];

const mockDocuments = [
  { id: '1', name: 'Q1_2024_Progress_Report.pdf', type: 'pdf', size: '2.4 MB', folder: 'RERA Filings', uploadedAt: '2024-02-15', uploadedBy: 'John Doe', status: 'approved' },
  { id: '2', name: 'Labour_Register_Jan_2024.xlsx', type: 'spreadsheet', size: '1.8 MB', folder: 'Labour Registers', uploadedAt: '2024-02-10', uploadedBy: 'Jane Smith', status: 'approved' },
  { id: '3', name: 'Site_Photo_Tower_A.jpg', type: 'image', size: '4.2 MB', folder: 'Project Photos', uploadedAt: '2024-02-14', uploadedBy: 'Mike Johnson', status: 'approved' },
  { id: '4', name: 'Invoice_INV-2024-001.pdf', type: 'pdf', size: '856 KB', folder: 'Financial Documents', uploadedAt: '2024-02-12', uploadedBy: 'John Doe', status: 'pending' },
  { id: '5', name: 'Safety_Audit_Report.pdf', type: 'pdf', size: '3.1 MB', folder: 'Compliance Certificates', uploadedAt: '2024-02-08', uploadedBy: 'Jane Smith', status: 'approved' },
  { id: '6', name: 'Construction_Contract_Tower_B.docx', type: 'document', size: '1.2 MB', folder: 'Contracts', uploadedAt: '2024-02-05', uploadedBy: 'John Doe', status: 'approved' },
];

const getFileIcon = (type: string) => {
  switch (type) {
    case 'pdf':
      return <FileText className="h-8 w-8 text-red-500" />;
    case 'image':
      return <Image className="h-8 w-8 text-blue-500" />;
    case 'spreadsheet':
      return <FileSpreadsheet className="h-8 w-8 text-green-500" />;
    default:
      return <File className="h-8 w-8 text-gray-500" />;
  }
};

export function DocumentVaultPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [isWorkflowOpen, setIsWorkflowOpen] = useState(false);

  const filteredDocuments = mockDocuments.filter(
    (doc) =>
      (!selectedFolder || doc.folder === selectedFolder) &&
      (!searchQuery || doc.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleOpenWorkflow = (doc: any) => {
    setSelectedDocument(doc);
    setIsWorkflowOpen(true);
  };

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Document Vault</h1>
            <p className="text-gray-600">Manage and organize all your project documents</p>
          </div>
          <Button className="bg-brand-primary hover:bg-brand-primary/90">
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
        </div>

        {/* Storage Usage */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Folder className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">Storage Usage</div>
                  <div className="text-sm text-gray-500">45.2 GB of 100 GB used</div>
                </div>
              </div>
              <div className="w-64">
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-primary rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Folders */}
        <div className="grid grid-cols-6 gap-4">
          {mockFolders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => setSelectedFolder(selectedFolder === folder.name ? null : folder.name)}
              className={`p-4 rounded-lg border text-left transition-all ${
                selectedFolder === folder.name
                  ? 'border-brand-primary bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className={`h-10 w-10 rounded-lg ${folder.color} flex items-center justify-center mb-3`}>
                <Folder className="h-5 w-5" />
              </div>
              <div className="font-medium text-gray-900 text-sm">{folder.name}</div>
              <div className="text-xs text-gray-500 mt-1">{folder.count} files</div>
            </button>
          ))}
        </div>

        {/* Documents Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle>
              {selectedFolder ? selectedFolder : 'All Documents'}
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({filteredDocuments.length} items)
              </span>
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <div className="flex border rounded-md">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-4 gap-4">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      {getFileIcon(doc.type)}
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="font-medium text-gray-900 text-sm truncate">{doc.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{doc.size}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge
                        variant={doc.status === 'approved' ? 'default' : 'secondary'}
                        className={`text-xs ${
                          doc.status === 'approved'
                            ? 'bg-green-100 text-green-800 hover:bg-green-100'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {doc.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{doc.uploadedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      {getFileIcon(doc.type)}
                      <div>
                        <div className="font-medium text-gray-900">{doc.name}</div>
                        <div className="text-sm text-gray-500">
                          {doc.folder} • {doc.size} • Uploaded by {doc.uploadedBy}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={doc.status === 'approved' ? 'default' : 'secondary'}
                        className={`${
                          doc.status === 'approved'
                            ? 'bg-green-100 text-green-800 hover:bg-green-100'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {doc.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8"
                        onClick={() => handleOpenWorkflow(doc)}
                      >
                        <Workflow className="h-4 w-4 mr-1" />
                        Workflow
                      </Button>
                      <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {filteredDocuments.length === 0 && (
              <div className="text-center py-12">
                <Folder className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No documents found</p>
                <p className="text-sm text-gray-400">Try adjusting your filters or upload a new document</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Document Approval Workflow Modal */}
        {selectedDocument && (
          <DocumentApprovalWorkflow
            isOpen={isWorkflowOpen}
            onClose={() => {
              setIsWorkflowOpen(false);
              setSelectedDocument(null);
            }}
            document={{
              id: selectedDocument.id,
              name: selectedDocument.name,
              type: selectedDocument.type,
              uploadedBy: selectedDocument.uploadedBy,
              uploadedAt: selectedDocument.uploadedAt,
              currentStatus: selectedDocument.status,
              version: "1.0",
            }}
            currentUser={{
              id: "u1",
              name: "Admin User",
              role: "Finance Head",
              canApprove: true,
              approvalLevel: 2,
            }}
          />
        )}
    </div>
  );
}
