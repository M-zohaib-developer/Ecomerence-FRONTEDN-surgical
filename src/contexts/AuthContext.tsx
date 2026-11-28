import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  avatar: string | null;
}

interface AuthContextValue {
  user: UserInfo | null;
  email: string | null;
  token: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<string | null>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth-token'));

  useEffect(() => {
    if (!token) { setUser(null); return; }
    api.get<{ user: UserInfo }>('/auth/me')
      .then(({ user: u }) => setUser(u))
      .catch(() => {
        localStorage.removeItem('auth-token');
        setToken(null);
        setUser(null);
      });
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      email: user?.email ?? null,
      token,
      signIn: async (email, password) => {
        try {
          const data = await api.post<{ token: string; user: UserInfo }>('/auth/login', { email, password });
          localStorage.setItem('auth-token', data.token);
          setToken(data.token);
          setUser(data.user);
          return null;
        } catch (err: any) {
          return err.message || 'Login failed';
        }
      },
      signUp: async (name, email, password) => {
        try {
          const data = await api.post<{ token: string; user: UserInfo }>('/auth/register', { name, email, password });
          localStorage.setItem('auth-token', data.token);
          setToken(data.token);
          setUser(data.user);
          return null;
        } catch (err: any) {
          return err.message || 'Registration failed';
        }
      },
      signOut: () => {
        localStorage.removeItem('auth-token');
        setToken(null);
        setUser(null);
      },
    }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
