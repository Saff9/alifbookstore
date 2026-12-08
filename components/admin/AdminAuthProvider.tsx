"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getSupabaseClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

export interface AdminSessionUser {
  id: string;
  email: string;
}

interface AdminAuthContextValue {
  user: AdminSessionUser | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  adminFetch: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseClientConfigured();
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [loading, setLoading] = useState(configured);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email || "" } : null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email || "" } : null);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, [configured]);

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error("Supabase client configuration is missing.");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
  }, []);

  const adminFetch = useCallback(
    async <T = unknown>(url: string, init: RequestInit = {}): Promise<T> => {
      const supabase = getSupabaseClient();
      const { data } = await (supabase?.auth.getSession() ||
        Promise.resolve({ data: { session: null } }));
      const token = data.session?.access_token || "";

      if (!token) {
        throw new Error("Not signed in.");
      }

      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${token}`);
      if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      const res = await fetch(url, { ...init, headers });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(resData.error || `Request failed (${res.status})`);
      }
      return resData as T;
    },
    []
  );

  return (
    <AdminAuthContext.Provider value={{ user, loading, configured, signIn, signOut, adminFetch }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
