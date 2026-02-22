import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, AuthTokens, UserRole } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  
  // Actions
  login: (user: User, tokens: AuthTokens) => void;
  logout: () => void;
  setToken: (token: string) => void;
  updateUser: (user: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  
  // Getters
  hasRole: (roles: UserRole[]) => boolean;
  canAccess: (module: string, action: string) => boolean;
}

const getPermissions = (role: UserRole): Record<string, string[]> => {
  const permissions: Record<UserRole, Record<string, string[]>> = {
    super_admin: {
      all: ["create", "read", "update", "delete", "approve", "admin"],
    },
    company_admin: {
      users: ["create", "read", "update", "delete"],
      projects: ["create", "read", "update", "delete"],
      rera: ["create", "read", "update", "delete", "approve"],
      labour: ["create", "read", "update", "delete", "approve"],
      financial: ["create", "read", "update", "delete", "approve"],
      documents: ["create", "read", "update", "delete", "approve"],
      settings: ["read", "update"],
      ehs: ["create", "read", "update", "delete", "approve"],
      contractors: ["create", "read", "update", "delete", "approve"],
    },
    compliance_officer: {
      projects: ["read"],
      rera: ["create", "read", "update"],
      labour: ["create", "read", "update"],
      documents: ["create", "read", "update"],
      ehs: ["create", "read", "update"],
      contractors: ["read", "update"],
    },
    finance_manager: {
      projects: ["read"],
      financial: ["create", "read", "update", "delete"],
      documents: ["read"],
    },
    project_manager: {
      projects: ["read", "update"],
      labour: ["create", "read", "update"],
      documents: ["create", "read", "update"],
      ehs: ["create", "read", "update"],
      contractors: ["read"],
    },
    site_engineer: {
      projects: ["read"],
      labour: ["create", "read", "update"],
      ehs: ["create", "read"],
    },
    viewer: {
      projects: ["read"],
      rera: ["read"],
      labour: ["read"],
      financial: ["read"],
      documents: ["read"],
      ehs: ["read"],
      contractors: ["read"],
    },
  };
  
  return permissions[role] || {};
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,

      login: (user, tokens) => {
        set({
          user,
          token: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setToken: (token) => {
        set({ token });
      },

      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setHasHydrated: (hydrated) => {
        set({ hasHydrated: hydrated });
      },

      hasRole: (roles) => {
        const user = get().user;
        if (!user) return false;
        return roles.includes(user.role);
      },

      canAccess: (module, action) => {
        const user = get().user;
        if (!user) return false;
        
        if (user.role === "super_admin") return true;
        
        const permissions = getPermissions(user.role);
        const modulePermissions = permissions[module] || [];
        return modulePermissions.includes(action);
      },
    }),
    {
      name: "nirmansetu-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
    }
  )
);