import { apiClient } from "./client";
import type { User, AuthTokens, LoginCredentials, ApiResponse } from "@/types";

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface VerifyTotpRequest {
  email: string;
  totpCode: string;
}

export const authApi = {
  /**
   * Login with email and password
   * First factor authentication - returns user or requires TOTP
   */
  login: async (credentials: LoginCredentials): Promise<ApiResponse<LoginResponse | { requiresTotp: true; email: string }>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse | { requiresTotp: true; email: string }>>(
      "/auth/login",
      credentials
    );
    return response.data;
  },

  /**
   * Verify TOTP code for second factor authentication
   */
  verifyTotp: async (data: VerifyTotpRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>("/auth/verify-totp", data);
    return response.data;
  },

  /**
   * Refresh access token using refresh token
   */
  refreshToken: async (refreshToken: string): Promise<ApiResponse<{ accessToken: string; expiresIn: number }>> => {
    const response = await apiClient.post<ApiResponse<{ accessToken: string; expiresIn: number }>>(
      "/auth/refresh",
      { refresh_token: refreshToken }
    );
    return response.data;
  },

  /**
   * Logout user and invalidate refresh token
   */
  logout: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/logout");
    return response.data;
  },

  /**
   * Request password reset email
   */
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/forgot-password", data);
    return response.data;
  },

  /**
   * Reset password with token
   */
  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/reset-password", data);
    return response.data;
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get<ApiResponse<User>>("/auth/me");
    return response.data;
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await apiClient.patch<ApiResponse<User>>("/auth/profile", data);
    return response.data;
  },

  /**
   * Change password
   */
  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/change-password", data);
    return response.data;
  },

  /**
   * Setup TOTP for 2FA
   */
  setupTotp: async (): Promise<ApiResponse<{ secret: string; qrCode: string }>> => {
    const response = await apiClient.post<ApiResponse<{ secret: string; qrCode: string }>>("/auth/totp/setup");
    return response.data;
  },

  /**
   * Enable TOTP after verification
   */
  enableTotp: async (data: { code: string }): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/totp/enable", data);
    return response.data;
  },

  /**
   * Disable TOTP
   */
  disableTotp: async (data: { password: string }): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>("/auth/totp/disable", data);
    return response.data;
  },
};
