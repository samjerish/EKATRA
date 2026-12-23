import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAccessToken } from '../lib/api';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
    mfaCode?: string,
  ) => Promise<{ user?: User; requiresMfa?: boolean }>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    age: number;
    phone?: string;
    state: string;
    preferredLanguage: string;
    privacyConsent: boolean;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrapSession = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh');
      const token = res.data?.data?.accessToken as string | undefined;
      const profile = res.data?.data?.user as User | undefined;
      if (token && profile) {
        setAccessToken(token);
        setUser(profile);
      } else {
        setAccessToken(null);
        setUser(null);
      }
    } catch {
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  const login = useCallback(async (email: string, password: string, mfaCode?: string) => {
    const res = await api.post('/auth/login', { email, password, ...(mfaCode ? { mfaCode } : {}) });
    if (res.data?.data?.requiresMfa) {
      return { requiresMfa: true };
    }
    const { accessToken, user: loggedUser } = res.data.data;
    setAccessToken(accessToken);
    setUser(loggedUser);
    return { user: loggedUser as User, requiresMfa: false };
  }, []);

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      age: number;
      phone?: string;
      state: string;
      preferredLanguage: string;
      privacyConsent: boolean;
    }) => {
      const res = await api.post('/auth/register', payload);
      const { accessToken, user: createdUser } = res.data.data;
      setAccessToken(accessToken);
      setUser(createdUser);
      return createdUser as User;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await api.get('/users/me');
    setUser(res.data.data);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
