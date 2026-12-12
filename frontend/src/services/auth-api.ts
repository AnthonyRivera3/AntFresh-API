import { supabase } from "../lib/supabase";

export interface VerifiedUser { id: string; email: string | null }

// Reusable for future private inventory requests. Get the current token, not a stale copy.
export async function authenticatedRequest(path: string, init: RequestInit = {}): Promise<Response> {
  if (!supabase) throw new Error("Supabase authentication is not configured.");
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  if (!base) throw new Error("Set VITE_API_URL and restart Vite.");
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error("Please sign in again.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.session.access_token}`);
  headers.set("Accept", "application/json");
  return fetch(`${base}${path}`, { ...init, headers, cache: "no-store" });
}

export async function getVerifiedUser(signal?: AbortSignal): Promise<VerifiedUser> {
  const response = await authenticatedRequest("/api/auth/me", { signal });
  if (!response.ok) throw new Error(`API verification failed (HTTP ${response.status}).`);
  const payload = await response.json();
  if (typeof payload?.user?.id !== "string") throw new Error("Unexpected authentication response.");
  return { id: payload.user.id, email: typeof payload.user.email === "string" ? payload.user.email : null };
}
