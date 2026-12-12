import { AlertCircle, RefreshCw } from "lucide-react";
import "./inventory-status.css";
import "./inventory-status-mobile.css";

export default function InventoryStatus({ loading, error, refresh }) {
  if (loading) return <div className="af-inventory-status" role="status"><RefreshCw size={19} className="af-inventory-spin" /> Loading catalog from AntFresh API…</div>;
  if (error) return <div className="af-inventory-status af-inventory-error" role="alert"><AlertCircle size={21} /><div><strong>Unable to load inventory</strong><p>{error}</p></div><button type="button" onClick={refresh}>Try again</button></div>;
  return null;
}
