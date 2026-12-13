import { Link } from "react-router-dom";
import { Layers, ArrowRight, RefreshCw } from "lucide-react";
import useInventory from "../../hooks/use-inventory.jsx";
import InventoryStatus from "../../components/inventory-status/inventory-status.jsx";
import { inventoryStats, wholeNumber } from "../../lib/inventory";
import "./departments.css";
import "./departments-mobile.css";

export default function Departments() {
  const { products, departments, loading, error, refresh } = useInventory();
  return <section className="af-departments-page">
    <div className="af-departments-heading"><div><span>BUSINESS WORKSPACE</span><h1>Departments</h1><p>Review your own inventory grouped by shared departments.</p></div><button type="button" onClick={refresh} disabled={loading}><RefreshCw size={17}/> Refresh</button></div>
    {loading || error ? <InventoryStatus loading={loading} error={error} refresh={refresh}/> : departments.length === 0 ? <p>No departments returned by the API.</p> : <div className="af-departments-grid">
      {departments.map(department => {
        const stats = inventoryStats(products.filter(p => p.department_id === department.id));
        return <article className="af-department-card" key={department.id}><div className="af-department-icon"><Layers size={24}/></div><h2>{department.name}</h2><p>{department.description || "Manage your merchandise in this department."}</p><div className="af-department-metrics"><div><span>Products</span><strong>{wholeNumber.format(stats.products)}</strong></div><div><span>Units</span><strong>{wholeNumber.format(stats.units)}</strong></div><div><span>Pallets</span><strong>{wholeNumber.format(stats.pallets)}</strong></div></div><Link to={`/dashboard/products?department=${department.id}`}>View products <ArrowRight size={16}/></Link></article>;
      })}
    </div>}
  </section>;
}
