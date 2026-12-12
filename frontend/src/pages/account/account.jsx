import { useState } from "react";
import { ShieldCheck, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import { supabase } from "../../lib/supabase";
import { getVerifiedUser } from "../../services/auth-api";
import "./account.css";
import "./account-mobile.css";

export default function Account() {
  const { user } = useAuth();
  const [verified, setVerified] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function verify() {
    setBusy(true); setError(""); setVerified(null);
    try {
      const result = await getVerifiedUser();
      if (result.id !== user?.id) throw new Error("Session changed. Please sign in again.");
      setVerified(result);
    } catch (err) { setError(err instanceof Error ? err.message : "Verification failed."); }
    finally { setBusy(false); }
  }
  async function logout() {
    if (!supabase) return;
    setBusy(true); setError("");
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
      if (signOutError) throw signOutError;
    } catch (err) { setError(err instanceof Error ? err.message : "Sign out failed."); }
    finally { setBusy(false); }
  }
  return <section className="af-account">
    <header><span>BUSINESS WORKSPACE</span><h1>Account settings</h1><p>Manage your AntFresh session and verify your API connection.</p></header>
    <div className="af-account-panel"><UserRound size={25} /><h2>Signed-in account</h2><p>Email</p><strong>{user?.email ?? "Unknown"}</strong><p>Account ID</p><code>{user?.id}</code></div>
    <div className="af-account-panel"><ShieldCheck size={25} /><h2>Backend authentication</h2><p>Send your current access token to Express and verify your identity with Supabase Auth.</p><button type="button" disabled={busy} onClick={verify}>Verify API session</button>{verified && <div role="status" className="af-account-success">API verified your account: {verified.email ?? verified.id}</div>}</div>
    {error && <p className="af-account-error" role="alert">{error}</p>}
    <button className="af-account-logout" type="button" disabled={busy} onClick={logout}><LogOut size={18} /> Sign out</button>
  </section>;
}
