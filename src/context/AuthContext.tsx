"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AUTH_COOKIE_NAME, AUTH_STORAGE_KEY, DEMO_CREDENTIALS } from "@/lib/constants";
import { clearSessionCookie, setSessionCookie } from "@/lib/cookies";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import type { AuthUser } from "@/lib/types";

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "User";
  return localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const storedUser = readStorage<AuthUser | null>(AUTH_STORAGE_KEY, null);
    setUser(storedUser);
    setIsInitialized(true);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    await new Promise((resolve) => setTimeout(resolve, 350));

    if (
      email.trim().toLowerCase() !== DEMO_CREDENTIALS.email ||
      password !== DEMO_CREDENTIALS.password
    ) {
      return { success: false, error: "Invalid email or password." };
    }

    const authUser: AuthUser = {
      email: DEMO_CREDENTIALS.email,
      name: deriveNameFromEmail(DEMO_CREDENTIALS.email),
    };

    writeStorage(AUTH_STORAGE_KEY, authUser);
    setSessionCookie(AUTH_COOKIE_NAME, authUser.email);
    setUser(authUser);

    return { success: true };
  }, []);

  const logout = useCallback(() => {
    removeStorage(AUTH_STORAGE_KEY);
    clearSessionCookie(AUTH_COOKIE_NAME);
    setUser(null);
    // A full navigation (not router.replace) so the browser back button can't
    // resurrect a protected page from Next's client-side router cache — that
    // cache lives in the JS heap, so only a real page reload discards it.
    window.location.replace("/login");
  }, []);

  const value = useMemo(
    () => ({ user, isInitialized, login, logout }),
    [user, isInitialized, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
