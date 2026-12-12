import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { AuthContext } from "./auth-context";
import { supabase, authConfigError } from "../lib/supabase";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState<string | null>(authConfigError);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    let revision = 0;
    // Subscribe before restoring the session; never await Supabase inside the callback.
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      revision++;
      setSession(nextSession);
      setError(null);
      setLoading(false);
    });
    const initialRevision = revision;
    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || revision !== initialRevision) return;
      setSession(sessionError ? null : data.session);
      setError(sessionError?.message ?? null);
      setLoading(false);
    }).catch(() => {
      if (!active || revision !== initialRevision) return;
      setError("Unable to restore your session. Please sign in again.");
      setLoading(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  return <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, error }}>
    {children}
  </AuthContext.Provider>;
}
