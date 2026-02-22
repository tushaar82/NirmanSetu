"""Firebase service for Firestore, Auth, and Storage operations."""
import json
import uuid
from typing import Optional, Any, Dict, List
from datetime import datetime

import firebase_admin
from firebase_admin import credentials, firestore, auth, storage
from firebase_admin.exceptions import FirebaseError

from app.config import settings


class MockFirestore:
    """In-memory mock Firestore for development mode."""
    
    def __init__(self):
        self._data: Dict[str, Dict[str, Any]] = {}
    
    def collection(self, name: str):
        return MockCollection(self._data, name)


class MockCollection:
    """Mock Firestore collection."""
    
    def __init__(self, data: Dict, collection_name: str):
        self._data = data
        self._collection = collection_name
        if collection_name not in data:
            data[collection_name] = {}
    
    def document(self, doc_id: str):
        return MockDocument(self._data, self._collection, doc_id)
    
    def where(self, field: str, op: str, value: Any):
        return MockQuery(self._data, self._collection, [(field, op, value)])
    
    def order_by(self, field: str):
        return MockQuery(self._data, self._collection, [], order_by=field)
    
    def limit(self, n: int):
        return MockQuery(self._data, self._collection, [], limit=n)
    
    def offset(self, n: int):
        return MockQuery(self._data, self._collection, [], offset=n)
    
    def stream(self):
        docs = list(self._data.get(self._collection, {}).values())
        return [MockDocSnapshot(d["id"], d) for d in docs]


class MockQuery:
    """Mock Firestore query."""
    
    def __init__(self, data: Dict, collection: str, filters: List, order_by: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None):
        self._data = data
        self._collection = collection
        self._filters = filters
        self._order_by = order_by
        self._limit = limit
        self._offset = offset
    
    def where(self, field: str, op: str, value: Any):
        self._filters.append((field, op, value))
        return self
    
    def order_by(self, field: str):
        self._order_by = field
        return self
    
    def limit(self, n: int):
        self._limit = n
        return self
    
    def offset(self, n: int):
        self._offset = n
        return self
    
    def stream(self):
        docs = list(self._data.get(self._collection, {}).values())
        
        # Apply filters
        for field, op, value in self._filters:
            if op == "==":
                docs = [d for d in docs if d.get(field) == value]
            elif op == "!=":
                docs = [d for d in docs if d.get(field) != value]
            elif op == "in":
                docs = [d for d in docs if d.get(field) in value]
        
        # Apply offset and limit
        if self._offset:
            docs = docs[self._offset:]
        if self._limit:
            docs = docs[:self._limit]
        
        return [MockDocSnapshot(d["id"], d) for d in docs]


class MockDocSnapshot:
    """Mock document snapshot."""
    
    def __init__(self, doc_id: str, data: Dict):
        self.id = doc_id
        self._data = data
        self.exists = True
    
    def to_dict(self):
        return self._data.copy()


class MockDocument:
    """Mock Firestore document."""
    
    def __init__(self, data: Dict, collection: str, doc_id: str):
        self._data = data
        self._collection = collection
        self._doc_id = doc_id
    
    def get(self):
        col = self._data.get(self._collection, {})
        if self._doc_id in col:
            return MockDocSnapshot(self._doc_id, col[self._doc_id])
        return MockDocSnapshot(self._doc_id, {"id": self._doc_id})
    
    def set(self, data: Dict):
        if self._collection not in self._data:
            self._data[self._collection] = {}
        data["id"] = self._doc_id
        self._data[self._collection][self._doc_id] = data
    
    def update(self, data: Dict):
        if self._collection in self._data and self._doc_id in self._data[self._collection]:
            self._data[self._collection][self._doc_id].update(data)
    
    def delete(self):
        if self._collection in self._data and self._doc_id in self._data[self._collection]:
            del self._data[self._collection][self._doc_id]


class FirebaseService:
    """Service for Firebase operations."""
    
    _instance = None
    _initialized = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if FirebaseService._initialized:
            return
        
        self._initialize_firebase()
        FirebaseService._initialized = True
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK."""
        # Check if credentials are provided
        if not settings.FIREBASE_PROJECT_ID or not settings.FIREBASE_PRIVATE_KEY:
            print("WARNING: Firebase credentials not configured. Using in-memory mock database for development.")
            self.db = MockFirestore()
            self.auth = None
            self.bucket = None
            return
        
        try:
            # Create credentials from settings
            cred_dict = {
                "type": "service_account",
                "project_id": settings.FIREBASE_PROJECT_ID,
                "private_key_id": settings.FIREBASE_PRIVATE_KEY_ID,
                "private_key": settings.FIREBASE_PRIVATE_KEY.replace("\\n", "\n"),
                "client_email": settings.FIREBASE_CLIENT_EMAIL,
                "client_id": settings.FIREBASE_CLIENT_ID,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
                "client_x509_cert_url": settings.FIREBASE_CLIENT_CERT_URL,
            }
            
            cred = credentials.Certificate(cred_dict)
            
            # Initialize with storage bucket
            firebase_admin.initialize_app(
                cred,
                {
                    "storageBucket": settings.FIREBASE_STORAGE_BUCKET
                }
            )
            
            self.db = firestore.client()
            self.auth = auth
            self.bucket = storage.bucket()
            
        except Exception as e:
            print(f"Firebase initialization error: {e}. Using in-memory mock database.")
            self.db = MockFirestore()
            self.auth = None
            self.bucket = None
    
    # === Firestore Operations ===
    
    def create_document(self, collection: str, data: Dict[str, Any], doc_id: Optional[str] = None) -> str:
        """Create a document in Firestore."""
        if doc_id is None:
            doc_id = str(uuid.uuid4())
        
        # Add timestamps
        data["created_at"] = datetime.utcnow()
        data["updated_at"] = None
        
        self.db.collection(collection).document(doc_id).set(data)
        return doc_id
    
    def get_document(self, collection: str, doc_id: str) -> Optional[Dict[str, Any]]:
        """Get a document from Firestore."""
        doc_ref = self.db.collection(collection).document(doc_id)
        doc = doc_ref.get()
        
        if doc.exists:
            data = doc.to_dict()
            data["id"] = doc_id
            return data
        return None
    
    def update_document(self, collection: str, doc_id: str, data: Dict[str, Any]) -> bool:
        """Update a document in Firestore."""
        try:
            data["updated_at"] = datetime.utcnow()
            self.db.collection(collection).document(doc_id).update(data)
            return True
        except FirebaseError:
            return False
    
    def delete_document(self, collection: str, doc_id: str) -> bool:
        """Delete a document from Firestore."""
        try:
            self.db.collection(collection).document(doc_id).delete()
            return True
        except FirebaseError:
            return False
    
    def query_documents(
        self,
        collection: str,
        filters: Optional[List[tuple]] = None,
        order_by: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Query documents from Firestore with filters.
        
        Args:
            collection: Collection name
            filters: List of (field, op, value) tuples
            order_by: Field to order by
            limit: Maximum number of documents
            offset: Number of documents to skip
        """
        query = self.db.collection(collection)
        
        if filters:
            for field, op, value in filters:
                query = query.where(field, op, value)
        
        if order_by:
            query = query.order_by(order_by)
        
        if offset:
            query = query.offset(offset)
        
        if limit:
            query = query.limit(limit)
        
        docs = query.stream()
        results = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            results.append(data)
        
        return results
    
    def count_documents(self, collection: str, filters: Optional[List[tuple]] = None) -> int:
        """Count documents in a collection."""
        query = self.db.collection(collection)
        
        if filters:
            for field, op, value in filters:
                query = query.where(field, op, value)
        
        return len(list(query.stream()))
    
    # === Auth Operations ===
    
    def create_user(self, email: str, password: str, display_name: Optional[str] = None) -> str:
        """Create a Firebase Auth user."""
        user = self.auth.create_user(
            email=email,
            password=password,
            display_name=display_name
        )
        return user.uid
    
    def get_user_by_email(self, email: str) -> Optional[auth.UserRecord]:
        """Get user by email."""
        try:
            return self.auth.get_user_by_email(email)
        except auth.UserNotFoundError:
            return None
    
    def get_user(self, uid: str) -> Optional[auth.UserRecord]:
        """Get user by UID."""
        try:
            return self.auth.get_user(uid)
        except auth.UserNotFoundError:
            return None
    
    def update_user(self, uid: str, **kwargs) -> bool:
        """Update user properties."""
        try:
            self.auth.update_user(uid, **kwargs)
            return True
        except FirebaseError:
            return False
    
    def delete_user(self, uid: str) -> bool:
        """Delete a user."""
        try:
            self.auth.delete_user(uid)
            return True
        except FirebaseError:
            return False
    
    def verify_id_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify Firebase ID token."""
        try:
            return self.auth.verify_id_token(token)
        except Exception:
            return None
    
    # === Storage Operations ===
    
    def upload_file(
        self,
        file_data: bytes,
        destination_path: str,
        content_type: Optional[str] = None
    ) -> str:
        """Upload a file to Firebase Storage."""
        blob = self.bucket.blob(destination_path)
        
        if content_type:
            blob.content_type = content_type
        
        blob.upload_from_string(file_data)
        
        # Make publicly accessible (or use signed URLs)
        blob.make_public()
        
        return blob.public_url
    
    def upload_file_from_path(self, local_path: str, destination_path: str) -> str:
        """Upload a file from local path."""
        blob = self.bucket.blob(destination_path)
        blob.upload_from_filename(local_path)
        blob.make_public()
        return blob.public_url
    
    def download_file(self, source_path: str) -> bytes:
        """Download a file from Firebase Storage."""
        blob = self.bucket.blob(source_path)
        return blob.download_as_bytes()
    
    def delete_file(self, file_path: str) -> bool:
        """Delete a file from Firebase Storage."""
        try:
            blob = self.bucket.blob(file_path)
            blob.delete()
            return True
        except Exception:
            return False
    
    def get_file_url(self, file_path: str, expiration: int = 3600) -> str:
        """Get signed URL for a file."""
        blob = self.bucket.blob(file_path)
        return blob.generate_signed_url(expiration=expiration)


# Global instance
firebase_service = FirebaseService()