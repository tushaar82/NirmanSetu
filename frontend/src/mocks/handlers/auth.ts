import { http, HttpResponse } from "msw";
import type { User, AuthTokens } from "@/types";

const mockTokens: AuthTokens = {
  accessToken: "mock_access_token_" + Date.now(),
  refreshToken: "mock_refresh_token_" + Date.now(),
  expiresIn: 3600,
};

const mockUser: User = {
  id: "user_001",
  email: "admin@example.com",
  name: "Admin User",
  role: "company_admin",
  companyId: "comp_001",
  phone: "+91-98765-43210",
  isActive: true,
  lastLogin: new Date().toISOString(),
  createdAt: "2024-01-01T00:00:00Z",
};

export const authHandlers = [
  // Login
  http.post("/api/v1/auth/login", async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    
    // Simple validation
    if (!body.email || !body.password) {
      return HttpResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Mock successful login
    return HttpResponse.json({
      success: true,
      data: {
        user: mockUser,
        tokens: mockTokens,
      },
    });
  }),

  // Logout
  http.post("/api/v1/auth/logout", () => {
    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),

  // Refresh Token
  http.post("/api/v1/auth/refresh", () => {
    return HttpResponse.json({
      success: true,
      data: {
        tokens: {
          ...mockTokens,
          accessToken: "mock_access_token_refreshed_" + Date.now(),
        },
      },
    });
  }),

  // Get Current User
  http.get("/api/v1/auth/me", () => {
    return HttpResponse.json({
      success: true,
      data: mockUser,
    });
  }),
];
