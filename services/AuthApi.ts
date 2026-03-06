import { apiJson } from "@/services/ApiClient";

export type ApiUser = {
  id: string;
  email: string;
  name?: string | null;
  role: string;
  status: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

export const AuthApi = {
  login(email: string, password: string) {
    return apiJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  register(email: string, password: string) {
    return apiJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  refresh(refreshToken: string) {
    return apiJson<AuthResponse>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
  logout(refreshToken: string) {
    return apiJson<void>("/api/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
  me(accessToken: string) {
    return apiJson<ApiUser>("/api/me", { method: "GET", accessToken });
  },
};
