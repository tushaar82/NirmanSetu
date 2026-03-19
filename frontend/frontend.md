# NirmanSetu - Frontend Architecture Documentation

> **Frontend Stack**: React 19 + TypeScript + Vite + Tailwind CSS  
> **AI Brain**: OpenClaw AI Agent  
> **Backend API**: FastAPI (Python)  
> **Storage**: Firebase Storage  
> **Real-time**: Firebase + WebSockets

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [AI Integration - OpenClaw](#ai-integration---openclaw)
3. [Backend API - FastAPI](#backend-api---fastapi)
4. [Firebase Integration](#firebase-integration)
5. [Multi-User Architecture](#multi-user-architecture)
6. [State Management](#state-management)
7. [Data Flow](#data-flow)
8. [Authentication Flow](#authentication-flow)
9. [Real-time Updates](#real-time-updates)
10. [File Storage Strategy](#file-storage-strategy)
11. [API Client Configuration](#api-client-configuration)
12. [Component Architecture](#component-architecture)
13. [Environment Configuration](#environment-configuration)
14. [Deployment Architecture](#deployment-architecture)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Web App   │  │  Mobile PWA │  │  Admin App  │  │  External Clients   │ │
│  │   (React)   │  │   (React)   │  │   (React)   │  │    (API Keys)       │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
└─────────┼────────────────┼────────────────┼────────────────────┼────────────┘
          │                │                │                    │
          └────────────────┴────────────────┴────────────────────┘
                                    │
                              WebSocket/SSE
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────┐
│                              AI LAYER (OpenClaw)                            │
│  ┌────────────────────────────────┴─────────────────────────────────────┐    │
│  │                         OpenClaw AI Agent                            │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │    │
│  │  │   NLP Engine │ │   Reasoning  │ │   Predictive │ │  Document    │ │    │
│  │  │   (Intent)   │ │   Engine     │ │   Analytics  │ │  Processor   │ │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │    │
│  │  │  Compliance  │ │   Financial  │ │    Risk      │ │  Workflow    │ │    │
│  │  │   Advisor    │ │   Analyst    │ │  Assessment  │ │  Automation  │ │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │    │
│  └──────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ gRPC/REST
                                    │
┌───────────────────────────────────┼─────────────────────────────────────────┐
│                           API LAYER (FastAPI)                               │
│  ┌────────────────────────────────┴─────────────────────────────────────┐    │
│  │                         FastAPI Backend                              │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │    │
│  │  │  Auth Router │ │ Project API  │ │ Compliance   │ │  Financial   │ │    │
│  │  │  (/auth)     │ │  (/projects) │ │   Router     │ │   Router     │ │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │    │
│  │  │ Labour API   │ │ Document API │ │  RERA API    │ │  AI Proxy    │ │    │
│  │  │  (/labour)   │ │ (/documents) │ │  (/rera)     │ │  (/ai/*)     │ │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │    │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │    │
│  │  │  Safety API  │ │ Payment API  │ │ Tax API      │ │ WebSocket    │ │    │
│  │  │  (/safety)   │ │  (/payments) │ │ (/tax)       │ │  Handler     │ │    │
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │    │
│  └──────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
┌───────────────────▼────┐ ┌───────▼────────┐ ┌───▼────────────────────┐
│    FIREBASE STORAGE    │ │  CLOUD SQL     │ │   REDIS CACHE          │
│  ┌──────────────────┐  │ │  (PostgreSQL)  │ │   ┌────────────────┐   │
│  │  Documents       │  │ │                │ │   │  Session Store │   │
│  │  Images          │  │ │  Projects      │ │   │  Rate Limiting │   │
│  │  Videos          │  │ │  Users         │ │   │  Real-time Pub │   │
│  │  Backups         │  │ │  Compliance    │ │   └────────────────┘   │
│  └──────────────────┘  │ │  Financial     │ │                        │
└────────────────────────┘ └────────────────┘ └────────────────────────┘
```

---

## AI Integration - OpenClaw

### OpenClaw AI Agent Architecture

OpenClaw serves as the **cognitive brain** of the NirmanSetu platform, providing intelligent automation and decision support across all modules.

```typescript
// src/api/openclaw.api.ts
export interface OpenClawAgent {
  // Natural Language Interface
  processQuery(query: string, context: AIContext): Promise<AIResponse>;
  
  // Predictive Analytics
  predictProjectDelay(projectId: string): Promise<RiskPrediction>;
  forecastCostOverrun(projectId: string): Promise<CostForecast>;
  
  // Compliance Intelligence
  checkComplianceGaps(projectId: string): Promise<ComplianceGap[]>;
  generateFilingRecommendations(projectId: string): Promise<FilingAdvice[]>;
  
  // Document Intelligence
  extractDocumentData(file: File, docType: string): Promise<ExtractedData>;
  classifyDocument(content: string): Promise<DocumentClassification>;
  summarizeDocument(docId: string): Promise<DocumentSummary>;
  
  // Workflow Automation
  suggestWorkflowActions(context: WorkflowContext): Promise<ActionSuggestion[]>;
  autoFillForms(formType: string, projectId: string): Promise<FormData>;
}
```

### OpenClaw API Integration

```typescript
// src/api/openclaw.api.ts
import { apiClient } from './client';

export const openclawApi = {
  // Conversational AI
  chat: (message: string, sessionId?: string) =>
    apiClient.post('/ai/chat', { message, session_id: sessionId }),

  // Predictive Analytics
  predictDelays: (projectId: string) =>
    apiClient.post('/ai/predict/delays', { project_id: projectId }),

  predictCostOverrun: (projectId: string) =>
    apiClient.post('/ai/predict/cost', { project_id: projectId }),

  // Compliance AI
  checkCompliance: (params: ComplianceCheckParams) =>
    apiClient.post('/ai/compliance/check', params),

  suggestActions: (context: ActionContext) =>
    apiClient.post('/ai/suggest/actions', context),

  // Document AI
  extractFromDocument: (documentUrl: string, docType: string) =>
    apiClient.post('/ai/document/extract', { document_url: documentUrl, doc_type: docType }),

  classifyDocument: (content: string) =>
    apiClient.post('/ai/document/classify', { content }),

  // RERA Assistant
  generateQPRDraft: (projectId: string, quarter: string) =>
    apiClient.post('/ai/rera/qpr-draft', { project_id: projectId, quarter }),

  // Safety AI
  analyzeSafetyTrends: (projectId: string) =>
    apiClient.post('/ai/safety/analyze', { project_id: projectId }),

  predictSafetyIncidents: (projectId: string) =>
    apiClient.post('/ai/safety/predict', { project_id: projectId }),
};
```

### OpenClaw React Hooks

```typescript
// src/hooks/useOpenClaw.ts
import { useMutation, useQuery } from '@tanstack/react-query';
import { openclawApi } from '@/api/openclaw.api';

export const useOpenClawChat = () => {
  return useMutation({
    mutationFn: ({ message, sessionId }: { message: string; sessionId?: string }) =>
      openclawApi.chat(message, sessionId),
  });
};

export const useComplianceCheck = (projectId: string) => {
  return useQuery({
    queryKey: ['ai', 'compliance', projectId],
    queryFn: () => openclawApi.checkCompliance({ project_id: projectId }),
    enabled: !!projectId,
  });
};

export const usePredictiveAnalytics = (projectId: string) => {
  return useQuery({
    queryKey: ['ai', 'predictions', projectId],
    queryFn: async () => {
      const [delays, costs] = await Promise.all([
        openclawApi.predictDelays(projectId),
        openclawApi.predictCostOverrun(projectId),
      ]);
      return { delays: delays.data, costs: costs.data };
    },
    enabled: !!projectId,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
};
```

### AI Components

```typescript
// src/components/ai/AIChatWidget.tsx
export const AIChatWidget: React.FC = () => {
  const { mutate: sendMessage, isPending } = useOpenClawChat();
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId] = useState(() => generateSessionId());

  const handleSend = (message: string) => {
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    
    sendMessage(
      { message, sessionId },
      {
        onSuccess: (response) => {
          setMessages(prev => [
            ...prev,
            { role: 'assistant', content: response.data.response },
          ]);
        },
      }
    );
  };

  return (
    <ChatInterface
      messages={messages}
      onSend={handleSend}
      isLoading={isPending}
      placeholder="Ask OpenClaw about your projects..."
    />
  );
};

// src/components/ai/AIInsightsCard.tsx
export const AIInsightsCard: React.FC<{ projectId: string }> = ({ projectId }) => {
  const { data: predictions, isLoading } = usePredictiveAnalytics(projectId);
  const { data: compliance } = useComplianceCheck(projectId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          OpenClaw AI Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <RiskAlerts predictions={predictions} />
        <ComplianceGaps gaps={compliance?.gaps} />
        <RecommendedActions actions={compliance?.suggestions} />
      </CardContent>
    </Card>
  );
};
```

---

## Backend API - FastAPI

### FastAPI Client Configuration

```typescript
// src/api/client.ts
import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/authStore';

const FASTAPI_BASE_URL = import.meta.env.VITE_FASTAPI_URL ?? 'http://localhost:8000';

class FastAPIClient {
  private client: AxiosInstance;
  private wsConnection: WebSocket | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: `${FASTAPI_BASE_URL}/api/v1`,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().token;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - Handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const refreshToken = useAuthStore.getState().refreshToken;
            const response = await axios.post(`${FASTAPI_BASE_URL}/api/v1/auth/refresh`, {
              refresh_token: refreshToken,
            });

            const { access_token } = response.data;
            useAuthStore.getState().setToken(access_token);
            
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            useAuthStore.getState().logout();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        // Handle FastAPI validation errors
        if (error.response?.status === 422) {
          const validationError = error.response.data as ValidationError;
          console.error('Validation Error:', validationError.detail);
        }

        return Promise.reject(error);
      }
    );
  }

  // WebSocket connection for real-time updates
  connectWebSocket(path: string, onMessage: (data: any) => void) {
    const token = useAuthStore.getState().token;
    const wsUrl = `${FASTAPI_BASE_URL.replace('http', 'ws')}/ws${path}?token=${token}`;
    
    this.wsConnection = new WebSocket(wsUrl);
    
    this.wsConnection.onopen = () => {
      console.log('WebSocket connected');
    };

    this.wsConnection.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    this.wsConnection.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.wsConnection.onclose = () => {
      console.log('WebSocket disconnected');
      // Attempt reconnection after 3 seconds
      setTimeout(() => this.connectWebSocket(path, onMessage), 3000);
    };

    return () => {
      this.wsConnection?.close();
    };
  }

  get instance() {
    return this.client;
  }
}

export const apiClient = new FastAPIClient().instance;
```

### API Module Organization

```typescript
// src/api/index.ts - API exports
export { apiClient } from './client';
export { openclawApi } from './openclaw.api';
export { authApi } from './auth.api';
export { projectsApi } from './projects.api';
export { workersApi } from './workers.api';
export { attendanceApi } from './attendance.api';
export { reraApi } from './rera.api';
export { financialApi } from './financial.api';
export { documentsApi } from './documents.api';
export { firebaseApi } from './firebase.api';
```

---

## Firebase Integration

### Firebase Configuration

```typescript
// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { getFirestore, collection, doc, onSnapshot, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
export const firestore = getFirestore(app);
```

### Firebase Storage API

```typescript
// src/api/firebase.api.ts
import { storage, firestore } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

export interface UploadProgress {
  progress: number;
  state: 'running' | 'paused' | 'success' | 'error';
  downloadURL?: string;
}

export const firebaseApi = {
  // Upload file with progress tracking
  uploadFile: (
    file: File,
    path: string,
    onProgress: (progress: UploadProgress) => void,
    metadata?: Record<string, string>
  ) => {
    const storageRef = ref(storage, `${path}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      customMetadata: {
        ...metadata,
        uploadedBy: metadata?.userId || 'anonymous',
        uploadedAt: new Date().toISOString(),
      },
    });

    return new Promise<string>((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress({
            progress,
            state: snapshot.state === 'running' ? 'running' : 'paused',
          });
        },
        (error) => {
          onProgress({ progress: 0, state: 'error' });
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          onProgress({ progress: 100, state: 'success', downloadURL });
          resolve(downloadURL);
        }
      );
    });
  },

  // Delete file from storage
  deleteFile: async (filePath: string) => {
    const fileRef = ref(storage, filePath);
    await deleteObject(fileRef);
  },

  // Get file URL
  getFileURL: async (filePath: string) => {
    const fileRef = ref(storage, filePath);
    return await getDownloadURL(fileRef);
  },

  // Real-time document sync
  syncDocument: <T>(collectionName: string, docId: string, callback: (data: T | null) => void) => {
    const docRef = doc(firestore, collectionName, docId);
    return onSnapshot(docRef, (snapshot) => {
      callback(snapshot.exists() ? (snapshot.data() as T) : null);
    });
  },

  // Real-time collection sync
  syncCollection: <T>(
    collectionName: string,
    constraints: any[],
    callback: (data: T[]) => void
  ) => {
    const q = query(collection(firestore, collectionName), ...constraints);
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
      callback(data);
    });
  },
};
```

### Firebase React Hooks

```typescript
// src/hooks/useFirebase.ts
import { useEffect, useState, useCallback } from 'react';
import { firebaseApi, UploadProgress } from '@/api/firebase.api';

export const useFirebaseUpload = () => {
  const [progress, setProgress] = useState<UploadProgress>({
    progress: 0,
    state: 'running',
  });
  const [isUploading, setIsUploading] = useState(false);

  const upload = useCallback(
    async (file: File, path: string, metadata?: Record<string, string>) => {
      setIsUploading(true);
      setProgress({ progress: 0, state: 'running' });

      try {
        const url = await firebaseApi.uploadFile(file, path, setProgress, metadata);
        return url;
      } finally {
        setIsUploading(false);
      }
    },
    []
  );

  return { upload, progress, isUploading };
};

export const useFirebaseSync = <T,>(
  collectionName: string,
  docId: string | null
) => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!docId) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = firebaseApi.syncDocument<T>(
      collectionName,
      docId,
      (newData) => {
        setData(newData);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, docId]);

  return { data, isLoading };
};
```

---

## Multi-User Architecture

### User Context & Stores

```typescript
// src/stores/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 
  | 'super_admin'
  | 'company_admin' 
  | 'compliance_officer'
  | 'project_manager'
  | 'finance_manager'
  | 'site_engineer'
  | 'viewer';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  companyId: string;
  permissions: string[];
  avatar?: string;
  isActive: boolean;
  lastLoginAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  
  // Actions
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  logout: () => void;
  setHasHydrated: (state: boolean) => void;
  
  // Multi-user helpers
  hasPermission: (permission: string) => boolean;
  hasRole: (roles: UserRole[]) => boolean;
  canAccessProject: (projectId: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      hasHydrated: false,

      setUser: (user) => set({ user, isAuthenticated: true }),
      setToken: (token) => set({ token }),
      setRefreshToken: (refreshToken) => set({ refreshToken }),
      logout: () => set({ user: null, token: null, refreshToken: null, isAuthenticated: false }),
      setHasHydrated: (state) => set({ hasHydrated: state }),

      hasPermission: (permission) => {
        const { user } = get();
        return user?.permissions.includes(permission) || false;
      },

      hasRole: (roles) => {
        const { user } = get();
        return user ? roles.includes(user.role) : false;
      },

      canAccessProject: (projectId) => {
        const { user } = get();
        if (!user) return false;
        if (user.role === 'super_admin') return true;
        // Check project access from user's assigned projects
        return user.permissions.includes(`project:${projectId}`);
      },
    }),
    {
      name: 'auth-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
```

### Multi-User Presence

```typescript
// src/stores/presenceStore.ts
import { create } from 'zustand';
import { firestore } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

interface UserPresence {
  userId: string;
  userName: string;
  avatar?: string;
  status: 'online' | 'away' | 'offline';
  lastSeen: Date;
  currentPage?: string;
}

interface PresenceState {
  onlineUsers: UserPresence[];
  currentUserPresence: UserPresence | null;
  
  updatePresence: (status: UserPresence['status'], currentPage?: string) => void;
  subscribeToPresence: (companyId: string) => () => void;
}

export const usePresenceStore = create<PresenceState>((set, get) => ({
  onlineUsers: [],
  currentUserPresence: null,

  updatePresence: async (status, currentPage) => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    const presenceRef = doc(firestore, 'presence', user.id);
    await setDoc(presenceRef, {
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`,
      avatar: user.avatar,
      status,
      currentPage,
      lastSeen: serverTimestamp(),
      companyId: user.companyId,
    }, { merge: true });
  },

  subscribeToPresence: (companyId) => {
    const presenceQuery = query(
      collection(firestore, 'presence'),
      where('companyId', '==', companyId),
      where('status', 'in', ['online', 'away'])
    );

    const unsubscribe = onSnapshot(presenceQuery, (snapshot) => {
      const users = snapshot.docs.map((doc) => ({
        ...doc.data(),
        lastSeen: doc.data().lastSeen?.toDate(),
      })) as UserPresence[];
      
      set({ onlineUsers: users });
    });

    return unsubscribe;
  },
}));
```

### Role-Based Components

```typescript
// src/components/auth/RoleGuard.tsx
import { Navigate } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/stores/authStore';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  children,
  fallback = <Navigate to="/unauthorized" replace />,
}) => {
  const hasRole = useAuthStore((state) => state.hasRole);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return hasRole(allowedRoles) ? <>{children}</> : <>{fallback}</>;
};

// src/components/auth/PermissionGuard.tsx
interface PermissionGuardProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  children,
  fallback = null,
}) => {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  return hasPermission(permission) ? <>{children}</> : <>{fallback}</>;
};
```

---

## Data Flow

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW PATTERN                               │
└─────────────────────────────────────────────────────────────────────────┘

User Action
     │
     ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  React Component │────▶│  TanStack Query │────▶│   FastAPI API   │
│                 │     │   (Mutation)    │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
     │                                               │
     │                                               │
     │         ┌─────────────────┐                   │
     └────────▶│  Local Cache    │◀──────────────────┘
               │   (Optimistic)  │
               └─────────────────┘
                         │
                         ▼
               ┌─────────────────┐
               │  Firebase RTDB  │  ◀── Real-time sync
               │   (Firestore)   │
               └─────────────────┘
                         │
                         ▼
               ┌─────────────────┐
               │  Other Clients  │  ◀── Multi-user sync
               └─────────────────┘
```

### Query Client Configuration

```typescript
// src/lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

// Query keys factory for type-safe caching
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    session: () => [...queryKeys.auth.all, 'session'] as const,
  },
  projects: {
    all: ['projects'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.projects.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.projects.all, 'detail', id] as const,
    health: (id: string) => [...queryKeys.projects.all, 'health', id] as const,
  },
  workers: {
    all: ['workers'] as const,
    list: (projectId: string) => [...queryKeys.workers.all, 'list', projectId] as const,
    detail: (id: string) => [...queryKeys.workers.all, 'detail', id] as const,
    attendance: (date: string) => [...queryKeys.workers.all, 'attendance', date] as const,
  },
  ai: {
    all: ['ai'] as const,
    insights: (projectId: string) => [...queryKeys.ai.all, 'insights', projectId] as const,
    predictions: (projectId: string) => [...queryKeys.ai.all, 'predictions', projectId] as const,
  },
  documents: {
    all: ['documents'] as const,
    list: (folderId: string) => [...queryKeys.documents.all, 'list', folderId] as const,
  },
};
```

---

## Authentication Flow

```typescript
// src/hooks/useAuth.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/stores/authStore';
import { queryKeys } from '@/lib/queryClient';

export const useLogin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setUser, setToken, setRefreshToken } = useAuthStore();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      const { user, access_token, refresh_token } = response.data;
      
      setUser(user);
      setToken(access_token);
      setRefreshToken(refresh_token);
      
      // Initialize Firebase presence
      initializePresence(user.companyId);
      
      // Pre-fetch critical data
      queryClient.prefetchQuery({
        queryKey: queryKeys.projects.list({}),
        queryFn: () => projectsApi.getProjects(),
      });
      
      navigate('/dashboard');
    },
  });
};

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      // Clear all queries
      queryClient.clear();
      
      // Clear auth state
      logout();
      
      navigate('/login');
    },
  });
};
```

---

## Real-time Updates

### WebSocket Hook

```typescript
// src/hooks/useWebSocket.ts
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';

interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: string;
}

export const useWebSocket = (path: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) return;

    const wsUrl = `${import.meta.env.VITE_WS_URL}/ws${path}?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setLastMessage(message);
    };

    return () => {
      ws.close();
    };
  }, [path, token]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return { isConnected, lastMessage, sendMessage };
};

// Usage for notifications
export const useNotifications = () => {
  const { lastMessage } = useWebSocket('/notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (lastMessage?.type === 'notification') {
      setNotifications((prev) => [lastMessage.payload, ...prev]);
      
      // Show browser notification
      if (Notification.permission === 'granted') {
        new Notification(lastMessage.payload.title, {
          body: lastMessage.payload.message,
          icon: '/logo.png',
        });
      }
    }
  }, [lastMessage]);

  return notifications;
};
```

### Real-time Collaboration

```typescript
// src/hooks/useRealtimeDocument.ts
import { useEffect, useState, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';

interface DocumentOperation {
  type: 'insert' | 'delete' | 'update';
  position: number;
  content?: string;
  userId: string;
  timestamp: number;
}

export const useRealtimeDocument = (documentId: string) => {
  const [content, setContent] = useState('');
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const { sendMessage, lastMessage, isConnected } = useWebSocket(`/documents/${documentId}`);

  useEffect(() => {
    if (lastMessage) {
      switch (lastMessage.type) {
        case 'init':
          setContent(lastMessage.payload.content);
          setActiveUsers(lastMessage.payload.activeUsers);
          break;
        case 'operation':
          applyOperation(lastMessage.payload);
          break;
        case 'user_joined':
          setActiveUsers((prev) => [...prev, lastMessage.payload.userId]);
          break;
        case 'user_left':
          setActiveUsers((prev) => prev.filter((id) => id !== lastMessage.payload.userId));
          break;
      }
    }
  }, [lastMessage]);

  const applyOperation = (operation: DocumentOperation) => {
    setContent((current) => {
      switch (operation.type) {
        case 'insert':
          return current.slice(0, operation.position) + operation.content + current.slice(operation.position);
        case 'delete':
          return current.slice(0, operation.position) + current.slice(operation.position + (operation.content?.length || 1));
        default:
          return current;
      }
    });
  };

  const sendOperation = useCallback((operation: Omit<DocumentOperation, 'userId' | 'timestamp'>) => {
    sendMessage({
      type: 'operation',
      payload: operation,
    });
  }, [sendMessage]);

  return { content, activeUsers, isConnected, sendOperation };
};
```

---

## File Storage Strategy

### Document Upload Component

```typescript
// src/components/documents/DocumentUploader.tsx
import { useFirebaseUpload } from '@/hooks/useFirebase';
import { Progress } from '@/components/ui/progress';

interface DocumentUploaderProps {
  projectId: string;
  folderId?: string;
  onUploadComplete: (url: string, metadata: any) => void;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  projectId,
  folderId,
  onUploadComplete,
}) => {
  const { upload, progress, isUploading } = useFirebaseUpload();
  const { user } = useAuthStore();

  const handleFileSelect = async (files: FileList) => {
    for (const file of Array.from(files)) {
      const path = `projects/${projectId}/documents${folderId ? `/${folderId}` : ''}`;
      
      const downloadURL = await upload(file, path, {
        projectId,
        folderId: folderId || 'root',
        uploadedBy: user?.id,
        contentType: file.type,
      });

      // Save metadata to FastAPI backend
      const metadata = await documentsApi.createDocument({
        projectId,
        folderId,
        name: file.name,
        url: downloadURL,
        size: file.size,
        mimeType: file.type,
      });

      onUploadComplete(downloadURL, metadata);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone onDrop={handleFileSelect} disabled={isUploading} />
      {isUploading && (
        <div className="space-y-2">
          <Progress value={progress.progress} />
          <p className="text-sm text-muted-foreground">
            {progress.state === 'running' ? 'Uploading...' : 'Processing...'}
          </p>
        </div>
      )}
    </div>
  );
};
```

---

## Environment Configuration

```bash
# .env.example

# FastAPI Backend
VITE_FASTAPI_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000

# OpenClaw AI Agent
VITE_OPENCLAW_URL=http://localhost:8001
VITE_OPENCLAW_WS_URL=ws://localhost:8001

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Application
VITE_APP_NAME=NirmanSetu
VITE_APP_VERSION=1.0.0
VITE_ENABLE_ANALYTICS=true
```

---

## Deployment Architecture

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```nginx
# nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy to FastAPI
    location /api/ {
        proxy_pass http://fastapi:8000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket proxy
    location /ws/ {
        proxy_pass http://fastapi:8000/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    environment:
      - VITE_FASTAPI_URL=http://api:8000
      - VITE_FIREBASE_API_KEY=${FIREBASE_API_KEY}
    depends_on:
      - api

  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/nirmansetu
      - REDIS_URL=redis://redis:6379
      - FIREBASE_CREDENTIALS=/secrets/firebase.json
      - OPENCLAW_URL=http://openclaw:8001
    depends_on:
      - db
      - redis

  openclaw:
    build:
      context: ./openclaw
      dockerfile: Dockerfile
    ports:
      - "8001:8001"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - MODEL_NAME=gpt-4
    volumes:
      - ./openclaw/models:/app/models

  db:
    image: postgres:15
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=nirmansetu
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## Performance Optimization

### Code Splitting

```typescript
// src/App.tsx
import { lazy, Suspense } from 'react';

// Lazy load route components
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const ProjectsPage = lazy(() => import('@/pages/projects/ProjectsPage'));
const RERAProjectListPage = lazy(() => import('@/pages/rera/RERAProjectListPage'));

// Loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen">
    <Loader2 className="w-8 h-8 animate-spin" />
  </div>
);

// Route with suspense
<Route
  path="/dashboard"
  element={
    <Suspense fallback={<PageLoader />}>
      <DashboardPage />
    </Suspense>
  }
/>
```

### Virtualization for Large Lists

```typescript
// src/components/workers/WorkerList.tsx
import { useVirtualizer } from '@tanstack/react-virtual';

export const WorkerList: React.FC<{ workers: Worker[] }> = ({ workers }) => {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: workers.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 72, // Estimated row height
  });

  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <WorkerCard worker={workers[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

*Last Updated: March 2026*  
*Frontend Version: 1.0*  
*Tech Stack: React 19 + TypeScript + Vite + Tailwind CSS + TanStack Query + Zustand + Firebase + FastAPI + OpenClaw AI*
