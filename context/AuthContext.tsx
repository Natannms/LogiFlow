import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApiBaseUrl } from "@/services/ApiClient";
import { ApiUser, AuthApi } from "@/services/AuthApi";

type AuthContextType = {
  user: ApiUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

const ACCESS_TOKEN_KEY = "auth:accessToken";
const REFRESH_TOKEN_KEY = "auth:refreshToken";
const USER_KEY = "auth:user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const apiUrl = getApiBaseUrl();
        if (!apiUrl) {
          if (!mounted) return;
          setLoading(false);
          return;
        }

        const storedRefresh = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        if (!storedRefresh) {
          if (!mounted) return;
          setLoading(false);
          return;
        }

        const res = await AuthApi.refresh(storedRefresh);
        if (!mounted) return;

        setUser(res.user);
        setAccessToken(res.accessToken);
        setRefreshToken(res.refreshToken);

        await AsyncStorage.multiSet([
          [ACCESS_TOKEN_KEY, res.accessToken],
          [REFRESH_TOKEN_KEY, res.refreshToken],
          [USER_KEY, JSON.stringify(res.user)],
        ]);
      } catch {
        await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY]);
        if (!mounted) return;
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const res = await AuthApi.login(email, password);
    setUser(res.user);
    setAccessToken(res.accessToken);
    setRefreshToken(res.refreshToken);
    await AsyncStorage.multiSet([
      [ACCESS_TOKEN_KEY, res.accessToken],
      [REFRESH_TOKEN_KEY, res.refreshToken],
      [USER_KEY, JSON.stringify(res.user)],
    ]);
  };

  const register = async (email: string, password: string) => {
    const res = await AuthApi.register(email, password);
    setUser(res.user);
    setAccessToken(res.accessToken);
    setRefreshToken(res.refreshToken);
    await AsyncStorage.multiSet([
      [ACCESS_TOKEN_KEY, res.accessToken],
      [REFRESH_TOKEN_KEY, res.refreshToken],
      [USER_KEY, JSON.stringify(res.user)],
    ]);
  };

  const logout = async () => {
    const storedRefresh = refreshToken ?? (await AsyncStorage.getItem(REFRESH_TOKEN_KEY));
    if (storedRefresh) {
      try {
        await AuthApi.logout(storedRefresh);
      } catch {}
    }
    await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY]);
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
  };

  const value = useMemo(
    () => ({ user, accessToken, refreshToken, loading, login, register, logout }),
    [user, accessToken, refreshToken, loading],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
