import { useState } from "react";
import { deleteInventory } from "../../services/private-inventory-api";
import "./delete-confirmation.css";
import "./delete-confirmation-mobile.css";

export default function DeleteConfirmation({ product, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (busy) return;
    setBusy(true); setError("");
    try { await deleteInventory(product.id); onDeleted(); }
    catch (err) { setError(err instanceof Error ? err.message : "Delete failed."); }
    finally { setBusy(false); }
  }
  return <section className="af-delete-confirmation" aria-labelledby="af-delete-title">
    <h2 id="af-delete-title">Remove {product.name}?</h2>
    <p>This removes the record from your private inventory, not the shared product catalog.</p>
    {error && <p role="alert" className="af-delete-error">{error}</p>}
    <div><button type="button" disabled={busy} onClick={onClose}>Cancel</button><button type="button" disabled={busy} onClick={remove}>{busy ? "Removing…" : "Remove product"}</button></div>
  </section>;
}
