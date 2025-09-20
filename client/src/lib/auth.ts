import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: "admin" | "manager" | "operator" | "inventory_manager";
}

export class AuthService {
  private static TOKEN_KEY = "auth_token";

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static async login(credentials: LoginCredentials) {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    const data = await response.json();
    
    if (data.token) {
      this.setToken(data.token);
    }
    
    return data;
  }

  static async register(userData: RegisterData) {
    const response = await apiRequest("POST", "/api/auth/register", userData);
    return response.json();
  }

  static async getCurrentUser() {
    const token = this.getToken();
    if (!token) {
      throw new Error("No authentication token found");
    }

    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  }

  static async logout() {
    this.removeToken();
    // Optionally call a logout endpoint on the server
    // await apiRequest("POST", "/api/auth/logout");
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  static async refreshToken() {
    // Implementation for token refresh if needed
    const response = await apiRequest("POST", "/api/auth/refresh");
    const data = await response.json();
    
    if (data.token) {
      this.setToken(data.token);
    }
    
    return data;
  }

  static hasRole(userRole: string, requiredRoles: string[]): boolean {
    return requiredRoles.includes(userRole);
  }

  static canAccess(userRole: string, resource: string): boolean {
    const permissions = {
      admin: ["all"],
      manager: ["manufacturing-orders", "work-orders", "work-centers", "products", "inventory", "reports"],
      operator: ["work-orders", "inventory"],
      inventory_manager: ["products", "inventory", "bill-of-materials", "reports"],
    };

    const userPermissions = permissions[userRole as keyof typeof permissions] || [];
    return userPermissions.includes("all") || userPermissions.includes(resource);
  }
}
