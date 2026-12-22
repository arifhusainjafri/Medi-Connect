import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UserProfile, UserRole } from '../types';

export interface AuthStatus {
  checked: boolean;
  configured: boolean;
  usersTableReady: boolean;
  userCount: number;
  message?: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  title?: string;
  department?: string;
  hospital?: string;
  phone?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  directoryUsers: UserProfile[];
  isAuthenticated: boolean;
  isLoading: boolean;
  authStatus: AuthStatus;
  checkStatus: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  logout: () => Promise<void>;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep JWT exclusively in JS/React memory (never stored in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [directoryUsers, setDirectoryUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    checked: false,
    configured: true,
    usersTableReady: true,
    userCount: 0,
  });

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (!res.ok) {
        setAuthStatus({
          checked: true,
          configured: false,
          usersTableReady: false,
          userCount: 0,
          message: 'Auth server unavailable.',
        });
        return;
      }
      const data = (await res.json()) as {
        configured: boolean;
        usersTableReady: boolean;
        userCount: number;
        message?: string;
      };
      setAuthStatus({
        checked: true,
        configured: Boolean(data.configured),
        usersTableReady: Boolean(data.usersTableReady),
        userCount: Number(data.userCount || 0),
        message: data.message,
      });
    } catch {
      setAuthStatus({
        checked: true,
        configured: false,
        usersTableReady: false,
        userCount: 0,
        message: 'Unable to reach authentication server.',
      });
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  // Load clinician directory from JWT-protected /api/users endpoint
  useEffect(() => {
    if (!token) {
      setDirectoryUsers([]);
      return;
    }
    let cancelled = false;
    fetch('/api/users', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data: { users?: UserProfile[] }) => {
        if (!cancelled && Array.isArray(data.users)) {
          setDirectoryUsers(data.users);
        }
      })
      .catch(() => {
        if (!cancelled) setDirectoryUsers([]);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: UserProfile;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Invalid email or password.');
      }
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: UserProfile;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Unable to create account.');
      }
      setToken(data.token);
      setUser(data.user);
      setAuthStatus((prev) => ({
        ...prev,
        usersTableReady: true,
        userCount: prev.userCount + 1,
      }));
      return data.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout; always clear in-memory session
    }
    setToken(null);
    setUser(null);
    setDirectoryUsers([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        directoryUsers,
        isAuthenticated: Boolean(token && user),
        isLoading,
        authStatus,
        checkStatus,
        login,
        register,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
