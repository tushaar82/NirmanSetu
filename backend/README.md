# NirmanSetu Backend API

FastAPI-based backend for NirmanSetu Construction Compliance Management Platform with Firebase integration and Google Gemini AI capabilities.

## Architecture

- **Framework**: FastAPI (Python 3.11+)
- **Database**: Firebase Firestore (NoSQL)
- **Authentication**: Firebase Auth with JWT tokens
- **File Storage**: Firebase Cloud Storage
- **AI Integration**: Google Gemini API (AI Studio)
- **Security**: JWT tokens, TOTP-based 2FA

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application factory
│   ├── config.py               # Environment configuration
│   ├── dependencies.py         # FastAPI dependencies
│   ├── models/                 # Pydantic models
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── worker.py
│   │   ├── rera.py
│   │   ├── contractor.py
│   │   ├── compliance.py
│   │   ├── financial.py
│   │   ├── documents.py
│   │   └── common.py
│   ├── routers/                # API route handlers
│   │   ├── __init__.py
│   │   ├── auth.py             # Authentication endpoints
│   │   ├── projects.py         # Project management
│   │   ├── workers.py          # Worker/labour management
│   │   ├── contractors.py      # Contractor management
│   │   ├── rera.py             # RERA compliance
│   │   ├── compliance.py       # BOCW, CLRA compliance
│   │   ├── financial.py        # Payments, transactions
│   │   ├── documents.py        # Document vault
│   │   ├── dashboard.py        # Dashboard analytics
│   │   └── ai.py               # Gemini AI endpoints
│   ├── services/               # Business logic services
│   │   ├── __init__.py
│   │   ├── firebase_service.py # Firebase operations
│   │   └── gemini_service.py   # Gemini AI integration
│   └── utils/                  # Utility functions
│       ├── __init__.py
│       └── security.py         # Security utilities
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## Setup Instructions

### 1. Prerequisites

- Python 3.11 or higher
- Firebase project with Firestore, Auth, and Storage enabled
- Google AI Studio API key (for Gemini)

### 2. Installation

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/macOS:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable Firestore Database, Authentication, and Storage
4. Go to Project Settings > Service Accounts
5. Click "Generate new private key"
6. Save the JSON file securely
7. Extract the following values for your `.env` file:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `private_key_id` → `FIREBASE_PRIVATE_KEY_ID`
   - `private_key` → `FIREBASE_PRIVATE_KEY`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `client_id` → `FIREBASE_CLIENT_ID`
   - `client_x509_cert_url` → `FIREBASE_CLIENT_CERT_URL`
   - `storage_bucket` → `FIREBASE_STORAGE_BUCKET`

### 4. Gemini AI Setup

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key
3. Add to `.env` as `GEMINI_API_KEY`

### 5. Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your credentials
nano .env  # or use your preferred editor
```

Required environment variables:

```env
# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour Key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_CLIENT_CERT_URL=https://www.googleapis.com/...
FIREBASE_STORAGE_BUCKET=your-project.appspot.com

# Gemini AI
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-pro

# JWT
JWT_SECRET_KEY=your-super-secret-key-change-in-production

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 6. Run the Server

```bash
# Development mode with auto-reload
python -m app.main

# Or using uvicorn directly
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API Base: http://localhost:8000/api/v1
- Documentation: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login with email/password
- `POST /api/v1/auth/verify-totp` - Verify TOTP for 2FA
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/forgot-password` - Request password reset

### Projects
- `GET /api/v1/projects` - List projects
- `POST /api/v1/projects` - Create project
- `GET /api/v1/projects/{id}` - Get project details
- `PUT /api/v1/projects/{id}` - Update project
- `DELETE /api/v1/projects/{id}` - Delete project

### Workers
- `GET /api/v1/workers` - List workers
- `POST /api/v1/workers` - Create worker
- `GET /api/v1/workers/{id}` - Get worker details
- `PUT /api/v1/workers/{id}` - Update worker
- `GET /api/v1/workers/{id}/bocw-eligibility` - Check BOCW eligibility

### Compliance
- `GET /api/v1/compliance/checklist` - Compliance checklist
- `GET /api/v1/compliance/calendar` - Compliance calendar
- `GET /api/v1/compliance/bocw/registrations` - BOCW registrations
- `POST /api/v1/compliance/bocw/registrations` - Create BOCW registration
- `GET /api/v1/compliance/bocw/cess-calculations` - BOCW cess calculations
- `POST /api/v1/compliance/bocw/cess-calculations` - Calculate BOCW cess
- `GET /api/v1/compliance/clra/registrations` - CLRA registrations
- `POST /api/v1/compliance/clra/registrations` - Create CLRA registration

### RERA
- `GET /api/v1/rera/filings` - RERA filings
- `POST /api/v1/rera/filings` - Create filing
- `GET /api/v1/rera/filings/{id}/compliance-check` - Check compliance

### Financial
- `GET /api/v1/financial/payments` - Payment requisitions
- `POST /api/v1/financial/payments` - Create payment
- `GET /api/v1/financial/transactions` - Transactions
- `POST /api/v1/financial/transactions` - Create transaction
- `GET /api/v1/financial/cost-control/summary` - Cost control summary

### Documents
- `GET /api/v1/documents` - List documents
- `POST /api/v1/documents/upload` - Upload document
- `GET /api/v1/documents/folders` - List folders
- `POST /api/v1/documents/folders` - Create folder

### AI
- `POST /api/v1/ai/rera-compliance-check` - Check RERA compliance
- `POST /api/v1/ai/bocw-cess-calculation` - Calculate BOCW cess
- `POST /api/v1/ai/rera-threshold-check` - Check RERA threshold

### Dashboard
- `GET /api/v1/dashboard/stats` - Dashboard statistics
- `GET /api/v1/dashboard/activities` - Recent activities

## Authentication Flow

1. **Login**: `POST /api/v1/auth/login`
   - Returns temporary token + TOTP requirement flag
   
2. **Verify TOTP** (if 2FA enabled): `POST /api/v1/auth/verify-totp`
   - Returns access_token + refresh_token
   
3. **Use API**: Include `Authorization: Bearer <access_token>` header

4. **Refresh Token**: `POST /api/v1/auth/refresh`
   - Use when access token expires

## Frontend Integration

Update your frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_USE_MOCK_API=false
```

The frontend API client in `frontend/src/api/client.ts` already handles:
- JWT token injection
- Automatic token refresh
- Error handling

## Firestore Collections

The backend uses the following Firestore collections:
- `users` - User profiles and company associations
- `companies` - Company information
- `projects` - Construction projects
- `workers` - Worker/labour data
- `contractors` - Contractor information
- `rera_filings` - RERA compliance filings
- `compliance_items` - Compliance checklist items
- `bocw_registrations` - BOCW registrations
- `bocw_cess_calculations` - BOCW cess calculations
- `clra_registrations` - CLRA registrations
- `payment_requisitions` - Payment requests
- `financial_transactions` - Financial transactions
- `cost_control_data` - Cost tracking data
- `documents` - Document metadata
- `document_folders` - Folder structure
- `document_workflows` - Approval workflows

## Development

### Running Tests

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

### Code Style

```bash
# Format with black
black app/

# Lint with ruff
ruff check app/
```

### Adding New Endpoints

1. Define models in `app/models/`
2. Create router in `app/routers/`
3. Add to `app/routers/__init__.py`
4. Register in `app/main.py`

## Production Deployment

### Environment Variables

Ensure these are set in production:
- `DEBUG=false`
- Strong `JWT_SECRET_KEY`
- Restricted `ALLOWED_ORIGINS`
- Firebase production project

### Docker Deployment

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY app/ ./app/

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t nirman-setu-backend .
docker run -p 8000:8000 --env-file .env nirman-setu-backend
```

## License

MIT License - See LICENSE file for details