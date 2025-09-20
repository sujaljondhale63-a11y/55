import { useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthService, type LoginCredentials, type RegisterData } from "@/lib/auth";
import type { User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["auth", "user"],
    queryFn: async () => {
      try {
        if (!AuthService.isAuthenticated()) {
          return null;
        }
        return await AuthService.getCurrentUser();
      } catch (error) {
        AuthService.removeToken();
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => AuthService.login(credentials),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
    onError: () => {
      AuthService.removeToken();
      queryClient.setQueryData(["auth", "user"], null);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (userData: RegisterData) => AuthService.register(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "user"], null);
      queryClient.clear();
    },
  });

  const refreshTokenMutation = useMutation({
    mutationFn: () => AuthService.refreshToken(),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "user"], data.user);
    },
    onError: () => {
      AuthService.removeToken();
      queryClient.setQueryData(["auth", "user"], null);
    },
  });

  return {
    // User state
    user,
    isLoading,
    error,
    isAuthenticated: !!user,

    // Auth actions
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
    refreshToken: refreshTokenMutation.mutate,

    // Loading states
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isRefreshing: refreshTokenMutation.isPending,

    // Helper functions
    hasRole: (requiredRoles: string[]) => 
      user ? AuthService.hasRole(user.role, requiredRoles) : false,
    canAccess: (resource: string) => 
      user ? AuthService.canAccess(user.role, resource) : false,
  };
}

// Hook for role-based access control
export function usePermissions() {
  const { user, hasRole, canAccess } = useAuth();

  return {
    isAdmin: hasRole(["admin"]),
    isManager: hasRole(["admin", "manager"]),
    isOperator: hasRole(["operator"]),
    isInventoryManager: hasRole(["inventory_manager"]),
    
    canManageOrders: canAccess("manufacturing-orders"),
    canManageWorkOrders: canAccess("work-orders"),
    canManageWorkCenters: canAccess("work-centers"),
    canManageProducts: canAccess("products"),
    canManageInventory: canAccess("inventory"),
    canViewReports: canAccess("reports"),
    
    userRole: user?.role,
  };
}
