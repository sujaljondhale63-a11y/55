import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("auth_token")
  );
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ["http://localhost:3001/api/auth/me"],
    enabled: !!token,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      console.log("Attempting login with:", email);
      const response = await apiRequest("POST", "http://localhost:3001/api/auth/login", {
        email,
        password,
      });
      const data = await response.json();
      console.log("Login response:", data);
      return data;
    },
    onSuccess: (data) => {
      console.log("Login successful, setting token:", data.token);
      localStorage.setItem("auth_token", data.token);
      setToken(data.token);
      queryClient.setQueryData(["http://localhost:3001/api/auth/me"], data.user);
    },
    onError: (error) => {
      console.error("Login mutation error:", error);
    },
  });

  const login = async (email: string, password: string) => {
    try {
      await loginMutation.mutateAsync({ email, password });
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    setToken(null);
    queryClient.clear();
  };

  // Update API request headers when token changes
  useEffect(() => {
    // This effect is no longer needed as we handle auth in apiRequest function
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user: (user as User) || null,
        login,
        logout,
        isLoading: isLoading && !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
