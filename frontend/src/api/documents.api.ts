import { apiClient } from "./client";
import type { 
  Document, 
  ApiResponse, 
  PaginatedResponse 
} from "@/types";

export interface UploadDocumentRequest {
  file: File;
  projectId?: string;
  documentType: string;
  title: string;
  folderPath: string;
  tags?: string[];
}

export interface DocumentFilters {
  projectId?: string;
  documentType?: string;
  status?: string;
  folderPath?: string;
  search?: string;
  page?: number;
  perPage?: number;
}

export interface DocumentVersion {
  id: string;
  version: number;
  filePath: string;
  fileSizeBytes: number;
  uploadedBy: string;
  createdAt: string;
}

export interface DocumentAnnotation {
  id: string;
  documentId: string;
  pageNumber: number;
  x: number;
  y: number;
  content: string;
  createdBy: string;
  createdAt: string;
}

export interface ApprovalAction {
  action: "approve" | "reject";
  comments?: string;
}

export const documentsApi = {
  /**
   * Get documents for a project
   */
  getDocuments: async (filters?: DocumentFilters): Promise<ApiResponse<PaginatedResponse<Document>>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Document>>>("/documents", {
      params: filters,
    });
    return response.data;
  },

  /**
   * Get document by ID
   */
  getDocument: async (id: string): Promise<ApiResponse<Document>> => {
    const response = await apiClient.get<ApiResponse<Document>>(`/documents/${id}`);
    return response.data;
  },

  /**
   * Upload a document
   */
  uploadDocument: async (data: UploadDocumentRequest): Promise<ApiResponse<Document>> => {
    const formData = new FormData();
    formData.append("file", data.file);
    if (data.projectId) {
      formData.append("project_id", data.projectId);
    }
    formData.append("document_type", data.documentType);
    formData.append("title", data.title);
    formData.append("folder_path", data.folderPath);
    if (data.tags) {
      formData.append("tags", JSON.stringify(data.tags));
    }

    const response = await apiClient.post<ApiResponse<Document>>("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /**
   * Delete a document (soft delete)
   */
  deleteDocument: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/documents/${id}`);
    return response.data;
  },

  /**
   * Get document versions
   */
  getDocumentVersions: async (id: string): Promise<ApiResponse<DocumentVersion[]>> => {
    const response = await apiClient.get<ApiResponse<DocumentVersion[]>>(`/documents/${id}/versions`);
    return response.data;
  },

  /**
   * Approve or reject a document
   */
  approveDocument: async (id: string, data: ApprovalAction): Promise<ApiResponse<Document>> => {
    const response = await apiClient.post<ApiResponse<Document>>(`/documents/${id}/approve`, data);
    return response.data;
  },

  /**
   * Add annotation to document
   */
  addAnnotation: async (
    documentId: string,
    data: {
      pageNumber: number;
      x: number;
      y: number;
      content: string;
    }
  ): Promise<ApiResponse<DocumentAnnotation>> => {
    const response = await apiClient.post<ApiResponse<DocumentAnnotation>>(
      `/documents/${documentId}/annotations`,
      data
    );
    return response.data;
  },

  /**
   * Get annotations for a document
   */
  getAnnotations: async (documentId: string): Promise<ApiResponse<DocumentAnnotation[]>> => {
    const response = await apiClient.get<ApiResponse<DocumentAnnotation[]>>(
      `/documents/${documentId}/annotations`
    );
    return response.data;
  },

  /**
   * Get presigned download URL for a document
   */
  getDownloadUrl: async (id: string): Promise<ApiResponse<{ downloadUrl: string; expiresAt: string }>> => {
    const response = await apiClient.get<ApiResponse<{ downloadUrl: string; expiresAt: string }>>(
      `/documents/${id}/download-url`
    );
    return response.data;
  },

  /**
   * Get folder tree structure
   */
  getFolderTree: async (projectId?: string): Promise<ApiResponse<Array<{
    path: string;
    name: string;
    documentCount: number;
    subfolders: string[];
  }>>> => {
    const response = await apiClient.get<ApiResponse<Array<{
      path: string;
      name: string;
      documentCount: number;
      subfolders: string[];
    }>>>("/documents/folders", { params: { project_id: projectId } });
    return response.data;
  },

  /**
   * Create new folder
   */
  createFolder: async (path: string, projectId?: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/documents/folders", {
      path,
      project_id: projectId,
    });
    return response.data;
  },

  /**
   * Get document statistics
   */
  getDocumentStats: async (projectId?: string): Promise<ApiResponse<{
    totalDocuments: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    storageUsed: number;
  }>> => {
    const response = await apiClient.get<ApiResponse<{
      totalDocuments: number;
      byType: Record<string, number>;
      byStatus: Record<string, number>;
      storageUsed: number;
    }>>("/documents/stats", { params: { project_id: projectId } });
    return response.data;
  },
};
