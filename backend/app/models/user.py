"""User and authentication models."""
from typing import Optional, Literal
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime

from .common import Address


UserRole = Literal[
    "super_admin",
    "company_admin", 
    "compliance_officer",
    "finance_manager",
    "project_manager",
    "site_engineer",
    "viewer"
]


SubscriptionTier = Literal["free", "starter", "professional", "enterprise"]


class Company(BaseModel):
    """Company model."""
    id: str
    name: str
    registration_number: str
    rera_registration: Optional[str] = None
    address: Address
    subscription_tier: SubscriptionTier = "starter"
    storage_quota_gb: int = 10
    storage_used_gb: float = 0.0
    logo: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class User(BaseModel):
    """User model."""
    id: str
    email: EmailStr
    name: str
    role: UserRole
    company_id: str
    phone: Optional[str] = None
    avatar: Optional[str] = None
    is_active: bool = True
    last_login: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    # 2FA fields
    totp_secret: Optional[str] = None
    totp_enabled: bool = False


class AuthTokens(BaseModel):
    """Authentication tokens."""
    access_token: str
    refresh_token: str
    expires_in: int  # seconds
    token_type: str = "bearer"


class LoginCredentials(BaseModel):
    """Login credentials."""
    email: EmailStr
    password: str
    remember_me: bool = False
    totp_code: Optional[str] = None


class LoginResponse(BaseModel):
    """Login response."""
    user: User
    tokens: AuthTokens


class LoginWithTotpResponse(BaseModel):
    """Login response when TOTP is required."""
    requires_totp: bool = True
    email: str


class ForgotPasswordRequest(BaseModel):
    """Forgot password request."""
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    """Reset password request."""
    token: str
    new_password: str = Field(..., min_length=8)


class ChangePasswordRequest(BaseModel):
    """Change password request."""
    current_password: str
    new_password: str = Field(..., min_length=8)


class TotpSetupResponse(BaseModel):
    """TOTP setup response."""
    secret: str
    qr_code: str  # base64 encoded QR code


class TotpEnableRequest(BaseModel):
    """TOTP enable request."""
    code: str


class TotpDisableRequest(BaseModel):
    """TOTP disable request."""
    password: str


class TotpVerifyRequest(BaseModel):
    """TOTP verification request."""
    email: str
    totp_code: str


class RefreshTokenRequest(BaseModel):
    """Refresh token request."""
    refresh_token: str


class RefreshTokenResponse(BaseModel):
    """Refresh token response."""
    access_token: str
    expires_in: int