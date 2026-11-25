"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import type { AuthResult, AuthUser } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<AuthResult>;
  /** redirectTo = null -> tidak pindah halaman */
  logout: (redirectTo?: string | null) => Promise<void>;
  getInitials: (name: string) => string;
}

const TOKEN_KEY = "bc_token";
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Pulihkan sesi saat halaman dimuat / di-refresh
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
      if (!saved) {
        setLoading(false);
        return;
      }
      const res = await apiRequest<{ user: AuthUser }>("/api/auth/me", { token: saved });
      if (cancelled) return;
      if (res.ok && res.data) {
        setToken(saved);
        setUser(res.data.user);
      } else if (res.status === 401 || res.status === 403) {
        localStorage.removeItem(TOKEN_KEY); // token kedaluwarsa / sudah logout
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<AuthResult> => {
    const res = await apiRequest<{ token: string; user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: { username, password },
    });
    if (!res.ok || !res.data) return { ok: false, message: res.message, errors: res.errors };
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return { ok: true, user: res.data.user };
  }, []);

  const logout = useCallback(
    async (redirectTo: string | null = "/login") => {
      if (token) await apiRequest("/api/auth/logout", { method: "POST", token });
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      if (redirectTo) router.replace(redirectTo);
    },
    [token, router]
  );

  const getInitials = useCallback((name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "AD";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, getInitials }),
    [user, loading, login, logout, getInitials]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}
