import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export interface AdminUser {
  username: string;
  email: string;
  role: string;
}

interface AdminAuthContextValue {
  token: string | null;
  user: AdminUser | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  // Token lives strictly in React state memory (never localStorage or sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ identifier, password }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          ok: false,
          message: `Authentication API returned HTTP ${response.status} (${contentType || 'non-JSON'}). Please ensure the backend server is running.`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        user?: AdminUser;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.token || !data.user) {
        return {
          ok: false,
          message: data.message || 'Sign-in failed. Please verify your credentials.',
        };
      }

      setToken(data.token);
      setUser(data.user);
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: 'Unable to reach authentication server. Please try again.',
      };
    }
  }, []);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
      }
      const response = await fetch(input, { ...init, headers });
      if (response.status === 401) {
        setToken(null);
        setUser(null);
      }
      return response;
    },
    [token],
  );

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      authFetch,
    }),
    [token, user, login, logout, authFetch],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
