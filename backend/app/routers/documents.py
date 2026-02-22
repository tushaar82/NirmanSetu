"""Documents router for document vault and management."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
from datetime import datetime

from app.models.common import ApiResponse, PaginatedResponse
from app.models.documents import (
    Document, DocumentCreate,
    DocumentFolder, DocumentFolderCreate,
    DocumentWorkflow, DocumentWorkflowCreate
)
from app.routers.auth import get_current_user
from app.services.firebase_service import FirebaseService

router = APIRouter(prefix="/documents", tags=["documents"])
firebase = FirebaseService()


@router.get("", response_model=ApiResponse[PaginatedResponse[Document]])
async def get_documents(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    folder_id: Optional[str] = Query(None),
    document_type: Optional[str] = Query(None, alias="type"),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get documents with filters."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if folder_id:
        filters.append(("folderId", "==", folder_id))
    if document_type:
        filters.append(("type", "==", document_type))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("documents", filters)
    
    # Filter by search term if provided
    if search:
        search_lower = search.lower()
        docs = [d for d in docs if search_lower in d.get("name", "").lower() or 
                search_lower in d.get("description", "").lower()]
    
    items = [Document(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Documents retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/upload", response_model=ApiResponse[Document])
async def upload_document(
    file: UploadFile = File(...),
    project_id: Optional[str] = Form(None),
    folder_id: Optional[str] = Form(None),
    document_type: str = Form(...),
    description: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),  # Comma-separated
    current_user: dict = Depends(get_current_user)
):
    """Upload a new document."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    # Read file content
    file_content = await file.read()
    file_size = len(file_content)
    
    # Generate storage path
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    storage_path = f"documents/{company_id or 'general'}/{timestamp}_{file.filename}"
    
    # Upload to Firebase Storage
    download_url = firebase.upload_file(file_content, storage_path)
    
    # Parse tags
    tag_list = [t.strip() for t in tags.split(",")] if tags else []
    
    # Create document record
    doc_data = {
        "companyId": company_id,
        "projectId": project_id,
        "folderId": folder_id,
        "name": file.filename,
        "description": description,
        "type": document_type,
        "mimeType": file.content_type or "application/octet-stream",
        "size": file_size,
        "storagePath": storage_path,
        "downloadUrl": download_url,
        "tags": tag_list,
        "status": "active",
        "uploadedBy": current_user["uid"],
        "uploadedByName": user_doc.get("displayName", "") if user_doc else "",
        "version": 1,
        "versions": [{
            "version": 1,
            "storagePath": storage_path,
            "downloadUrl": download_url,
            "uploadedAt": datetime.now().isoformat(),
            "uploadedBy": current_user["uid"]
        }],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }
    
    doc_id = firebase.create_document("documents", doc_data)
    doc_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Document uploaded successfully",
        data=Document(**doc_data)
    )


@router.get("/{document_id}", response_model=ApiResponse[Document])
async def get_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get document by ID."""
    doc = firebase.get_document("documents", document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return ApiResponse(
        success=True,
        message="Document retrieved",
        data=Document(**doc)
    )


@router.delete("/{document_id}", response_model=ApiResponse)
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a document (soft delete)."""
    doc = firebase.get_document("documents", document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Update status to deleted
    firebase.update_document("documents", document_id, {
        "status": "deleted",
        "deletedAt": datetime.now().isoformat(),
        "deletedBy": current_user["uid"]
    })
    
    return ApiResponse(
        success=True,
        message="Document deleted successfully"
    )


@router.get("/folders", response_model=ApiResponse[PaginatedResponse[DocumentFolder]])
async def get_folders(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    project_id: Optional[str] = Query(None),
    parent_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get document folders."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if project_id:
        filters.append(("projectId", "==", project_id))
    if parent_id:
        filters.append(("parentId", "==", parent_id))
    else:
        filters.append(("parentId", "==", None))
    
    docs = firebase.query_documents("document_folders", filters)
    items = [DocumentFolder(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Folders retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/folders", response_model=ApiResponse[DocumentFolder])
async def create_folder(
    data: DocumentFolderCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new folder."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    folder_data = data.model_dump()
    folder_data.update({
        "companyId": company_id,
        "createdBy": current_user["uid"],
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("document_folders", folder_data)
    folder_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Folder created",
        data=DocumentFolder(**folder_data)
    )


@router.get("/workflows", response_model=ApiResponse[PaginatedResponse[DocumentWorkflow]])
async def get_document_workflows(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    document_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """Get document approval workflows."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    filters = []
    if company_id:
        filters.append(("companyId", "==", company_id))
    if document_id:
        filters.append(("documentId", "==", document_id))
    if status:
        filters.append(("status", "==", status))
    
    docs = firebase.query_documents("document_workflows", filters)
    items = [DocumentWorkflow(**doc) for doc in docs]
    
    total = len(items)
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    paginated_items = items[start_idx:end_idx]
    
    return ApiResponse(
        success=True,
        message="Workflows retrieved",
        data=PaginatedResponse(
            items=paginated_items,
            total=total,
            page=page,
            limit=limit,
            total_pages=(total + limit - 1) // limit
        )
    )


@router.post("/workflows", response_model=ApiResponse[DocumentWorkflow])
async def create_document_workflow(
    data: DocumentWorkflowCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create document approval workflow."""
    user_doc = firebase.get_document("users", current_user["uid"])
    company_id = user_doc.get("companyId") if user_doc else None
    
    # Get document info
    doc = firebase.get_document("documents", data.documentId)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    workflow_data = data.model_dump()
    workflow_data.update({
        "companyId": company_id,
        "documentName": doc.get("name", ""),
        "status": "pending",
        "initiatedBy": current_user["uid"],
        "initiatedByName": user_doc.get("displayName", "") if user_doc else "",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    })
    
    doc_id = firebase.create_document("document_workflows", workflow_data)
    workflow_data["id"] = doc_id
    
    return ApiResponse(
        success=True,
        message="Workflow created",
        data=DocumentWorkflow(**workflow_data)
    )


@router.post("/workflows/{workflow_id}/approve", response_model=ApiResponse[DocumentWorkflow])
async def approve_document(
    workflow_id: str,
    comments: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Approve a document in workflow."""
    workflow = firebase.get_document("document_workflows", workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    user_doc = firebase.get_document("users", current_user["uid"])
    
    # Update workflow
    updates = {
        "status": "approved",
        "approvedBy": current_user["uid"],
        "approvedByName": user_doc.get("displayName", "") if user_doc else "",
        "approvedAt": datetime.now().isoformat(),
        "approvalComments": comments,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("document_workflows", workflow_id, updates)
    workflow.update(updates)
    
    # Update document status
    firebase.update_document("documents", workflow["documentId"], {
        "approvalStatus": "approved",
        "approvedAt": datetime.now().isoformat()
    })
    
    return ApiResponse(
        success=True,
        message="Document approved",
        data=DocumentWorkflow(**workflow)
    )


@router.post("/workflows/{workflow_id}/reject", response_model=ApiResponse[DocumentWorkflow])
async def reject_document(
    workflow_id: str,
    comments: str,
    current_user: dict = Depends(get_current_user)
):
    """Reject a document in workflow."""
    workflow = firebase.get_document("document_workflows", workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    user_doc = firebase.get_document("users", current_user["uid"])
    
    # Update workflow
    updates = {
        "status": "rejected",
        "rejectedBy": current_user["uid"],
        "rejectedByName": user_doc.get("displayName", "") if user_doc else "",
        "rejectedAt": datetime.now().isoformat(),
        "rejectionReason": comments,
        "updatedAt": datetime.now().isoformat()
    }
    
    firebase.update_document("document_workflows", workflow_id, updates)
    workflow.update(updates)
    
    # Update document status
    firebase.update_document("documents", workflow["documentId"], {
        "approvalStatus": "rejected"
    })
    
    return ApiResponse(
        success=True,
        message="Document rejected",
        data=DocumentWorkflow(**workflow)
    )