import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Leaf, ArrowRight } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/auth-context";
import "./auth.css";
import "./auth-mobile.css";

export default function AuthPage({ mode }) {
  const register = mode === "register";
  const { user, loading, error: sessionError } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const from = location.state?.from;
  // Only allow internal workspace routes after signing in.
  const destination = typeof from === "string" && /^\/dashboard(?:\/|\?|$)/.test(from) && !from.includes("\\") ? from : "/dashboard";

  if (user && !loading) return <Navigate to={destination} replace />;

  async function submit(event) {
    event.preventDefault();
    setError(""); setNotice("");
    if (!supabase || busy) return;
    if (register && password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      if (register) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (authError) throw authError;
        if (!data.session) setNotice("If registration is available for this email, check your inbox to confirm your account, then sign in.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
      }
      setPassword(""); setConfirm("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="af-auth-page">
    <section className="af-auth-card" aria-labelledby="af-auth-title">
      <div className="af-auth-mark"><Leaf size={26} /></div>
      <span className="af-auth-eyebrow">ANTFRESH BUSINESS WORKSPACE</span>
      <h1 id="af-auth-title">{register ? "Create your account" : "Welcome back"}</h1>
      <p>{register ? "Create a business account to get started." : "Sign in to access your inventory workspace."}</p>
      {sessionError && <div className="af-auth-error" role="alert">{sessionError}</div>}
      {error && <div className="af-auth-error" role="alert">{error}</div>}
      {notice && <div className="af-auth-notice" role="status">{notice}</div>}
      <form onSubmit={submit} className="af-auth-form">
        <label htmlFor="af-email">Email address</label>
        <input id="af-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@business.com" />
        <label htmlFor="af-password">Password</label>
        <input id="af-password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} />
        {register && <><label htmlFor="af-confirm">Confirm password</label><input id="af-confirm" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} /><small>Use at least 8 characters.</small></>}
        <button type="submit" disabled={busy || loading || !supabase}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}<ArrowRight size={18} /></button>
      </form>
      <p className="af-auth-switch">{register ? "Already have an account? " : "New to AntFresh? "}<Link to={register ? "/login" : "/register"} state={location.state}>{register ? "Sign in" : "Create an account"}</Link></p>
    </section>
  </main>;
}
