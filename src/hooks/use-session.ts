"use client";
import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase/browser";

/** The signed-in user in the browser, kept current as they sign in and out. */
export function useSessionUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    const db = browserDb();
    db.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = db.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

export function initials(name: string | undefined | null, fallback = "?") {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
