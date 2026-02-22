"""Authentication router."""
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer

from app.models.common import ApiResponse
from app.models.user import (
    LoginCredentials,
    LoginResponse,
    LoginWithTotpResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    TotpSetupResponse,
    TotpEnableRequest,
    TotpDisableRequest,
    TotpVerifyRequest,
    RefreshTokenRequest,
    RefreshTokenResponse,
    User
)
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token,
    generate_totp_secret,
    verify_totp,
    generate_qr_code
)
from app.services.firebase_service import firebase_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer()


@router.post("/login", response_model=ApiResponse[LoginResponse | LoginWithTotpResponse])
async def login(credentials: LoginCredentials):
    """Login with email and password."""
    # Find user by email
    users = firebase_service.query_documents(
        "users",
        filters=[("email", "==", credentials.email.lower())]
    )
    
    if not users:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    user_data = users[0]
    
    # Verify password (in production, we'd use Firebase Auth or hash comparison)
    # For now, we'll use a simple password check
    if not verify_password(credentials.password, user_data.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Check if TOTP is enabled
    if user_data.get("totp_enabled"):
        return ApiResponse(
            data=LoginWithTotpResponse(email=credentials.email),
            message="TOTP verification required"
        )
    
    # Generate tokens
    token_data = {"sub": user_data["id"], "email": user_data["email"], "role": user_data["role"]}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)
    
    # Update last login
    firebase_service.update_document("users", user_data["id"], {"last_login": datetime.utcnow()})
    
    # Remove sensitive data
    user_data.pop("password_hash", None)
    user_data.pop("totp_secret", None)
    
    return ApiResponse(
        data=LoginResponse(
            user=User(**user_data),
            tokens={
                "access_token": access_token,
                "refresh_token": refresh_token,
                "expires_in": 1800  # 30 minutes
            }
        ),
        message="Login successful"
    )


@router.post("/verify-totp", response_model=ApiResponse[LoginResponse])
async def verify_totp_code(data: TotpVerifyRequest):
    """Verify TOTP code for 2FA."""
    # Find user by email
    users = firebase_service.query_documents(
        "users",
        filters=[("email", "==", data.email.lower())]
    )
    
    if not users:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email"
        )
    
    user_data = users[0]
    
    # Verify TOTP
    if not user_data.get("totp_secret"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="TOTP not set up"
        )
    
    if not verify_totp(user_data["totp_secret"], data.totp_code):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid TOTP code"
        )
    
    # Generate tokens
    token_data = {"sub": user_data["id"], "email": user_data["email"], "role": user_data["role"]}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)
    
    # Update last login
    firebase_service.update_document("users", user_data["id"], {"last_login": datetime.utcnow()})
    
    # Remove sensitive data
    user_data.pop("password_hash", None)
    user_data.pop("totp_secret", None)
    
    return ApiResponse(
        data=LoginResponse(
            user=User(**user_data),
            tokens={
                "access_token": access_token,
                "refresh_token": refresh_token,
                "expires_in": 1800
            }
        ),
        message="Login successful"
    )


@router.post("/refresh", response_model=ApiResponse[RefreshTokenResponse])
async def refresh_token(data: RefreshTokenRequest):
    """Refresh access token."""
    payload = verify_token(data.refresh_token, token_type="refresh")
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    user_id = payload.get("sub")
    user = firebase_service.get_document("users", user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    # Generate new access token
    token_data = {"sub": user_id, "email": user["email"], "role": user["role"]}
    access_token = create_access_token(token_data)
    
    return ApiResponse(
        data=RefreshTokenResponse(
            access_token=access_token,
            expires_in=1800
        ),
        message="Token refreshed"
    )


@router.post("/logout", response_model=ApiResponse[None])
async def logout(current_user: dict = Depends(get_current_user)):
    """Logout user."""
    # In a more complex setup, we might blacklist tokens here
    return ApiResponse(data=None, message="Logout successful")


@router.post("/forgot-password", response_model=ApiResponse[None])
async def forgot_password(data: ForgotPasswordRequest):
    """Request password reset."""
    # Check if user exists
    users = firebase_service.query_documents(
        "users",
        filters=[("email", "==", data.email.lower())]
    )
    
    if not users:
        # Don't reveal if email exists
        return ApiResponse(data=None, message="If the email exists, a reset link has been sent")
    
    # In production, send email with reset token
    # For now, just return success
    return ApiResponse(data=None, message="If the email exists, a reset link has been sent")


@router.post("/reset-password", response_model=ApiResponse[None])
async def reset_password(data: ResetPasswordRequest):
    """Reset password with token."""
    # Verify token and get user
    payload = verify_token(data.token)
    
    if not payload or payload.get("type") != "password_reset":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired token"
        )
    
    user_id = payload.get("sub")
    
    # Update password
    firebase_service.update_document(
        "users",
        user_id,
        {"password_hash": hash_password(data.new_password)}
    )
    
    return ApiResponse(data=None, message="Password reset successful")


@router.get("/me", response_model=ApiResponse[User])
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user profile."""
    # Remove sensitive data
    current_user.pop("password_hash", None)
    current_user.pop("totp_secret", None)
    
    return ApiResponse(data=User(**current_user))


@router.patch("/profile", response_model=ApiResponse[User])
async def update_profile(
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update user profile."""
    allowed_fields = ["name", "phone", "avatar"]
    update_data = {k: v for k, v in data.items() if k in allowed_fields}
    
    firebase_service.update_document("users", current_user["id"], update_data)
    
    # Get updated user
    updated_user = firebase_service.get_document("users", current_user["id"])
    updated_user.pop("password_hash", None)
    updated_user.pop("totp_secret", None)
    
    return ApiResponse(data=User(**updated_user), message="Profile updated")


@router.post("/change-password", response_model=ApiResponse[None])
async def change_password(
    data: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user)
):
    """Change password."""
    # Verify current password
    if not verify_password(data.current_password, current_user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Update password
    firebase_service.update_document(
        "users",
        current_user["id"],
        {"password_hash": hash_password(data.new_password)}
    )
    
    return ApiResponse(data=None, message="Password changed successfully")


@router.post("/totp/setup", response_model=ApiResponse[TotpSetupResponse])
async def setup_totp(current_user: dict = Depends(get_current_user)):
    """Setup TOTP for 2FA."""
    # Generate new secret
    secret = generate_totp_secret()
    
    # Store secret temporarily (not enabled yet)
    firebase_service.update_document(
        "users",
        current_user["id"],
        {"totp_secret": secret, "totp_enabled": False}
    )
    
    # Generate QR code
    qr_code = generate_qr_code(secret, current_user["email"])
    
    return ApiResponse(
        data=TotpSetupResponse(secret=secret, qr_code=qr_code),
        message="Scan the QR code with your authenticator app"
    )


@router.post("/totp/enable", response_model=ApiResponse[None])
async def enable_totp(
    data: TotpEnableRequest,
    current_user: dict = Depends(get_current_user)
):
    """Enable TOTP after verification."""
    secret = current_user.get("totp_secret")
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="TOTP not set up"
        )
    
    # Verify code
    if not verify_totp(secret, data.code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid TOTP code"
        )
    
    # Enable TOTP
    firebase_service.update_document(
        "users",
        current_user["id"],
        {"totp_enabled": True}
    )
    
    return ApiResponse(data=None, message="TOTP enabled successfully")


@router.post("/totp/disable", response_model=ApiResponse[None])
async def disable_totp(
    data: TotpDisableRequest,
    current_user: dict = Depends(get_current_user)
):
    """Disable TOTP."""
    # Verify password
    if not verify_password(data.password, current_user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password is incorrect"
        )
    
    # Disable TOTP
    firebase_service.update_document(
        "users",
        current_user["id"],
        {"totp_enabled": False, "totp_secret": None}
    )
    
    return ApiResponse(data=None, message="TOTP disabled successfully")