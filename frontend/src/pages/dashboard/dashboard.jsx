import { Link } from "react-router-dom";
import { Package, Boxes, DollarSign, TriangleAlert, ArrowRight, Database } from "lucide-react";
import StatisticsCard from "../../components/statistics-card/statistics-card.jsx";
import "./dashboard.css";
import "./dashboard-mobile.css";

const stats = [
  { icon: Package, label: "Total products", description: "Product records" },
  { icon: DollarSign, label: "Inventory value", description: "Estimated stock value" },
  { icon: Boxes, label: "Total pallets", description: "Pallet inventory" },
  { icon: TriangleAlert, label: "Low stock", description: "Products needing attention" },
];

export default function Dashboard() {
  return (
    <section className="af-dashboard" aria-labelledby="af-dashboard-title">
      <div className="af-dashboard-heading"><div><span>BUSINESS WORKSPACE</span><h1 id="af-dashboard-title">Inventory overview</h1><p>Monitor products, departments and stock levels in one place.</p></div><Link to="/dashboard/products" className="af-dashboard-action">View products <ArrowRight size={17} /></Link></div>
      <div className="af-dashboard-preview-note">Layout preview · Live data and sign-in protection will be connected in the next phases.</div>
      <div className="af-dashboard-stats">{stats.map(stat => <StatisticsCard key={stat.label} {...stat} value="—" />)}</div>
      <div className="af-dashboard-panel">
        <div className="af-dashboard-panel-heading"><div><h2>Product inventory</h2><p>Your merchandise records will appear here.</p></div><Link to="/dashboard/products">All products <ArrowRight size={15} /></Link></div>
        <div className="af-dashboard-empty"><Database size={32} /><h3>API connection pending</h3><p>We'll retrieve your actual inventory from the Express API. No sample data is presented as real stock.</p></div>
      </div>
    </section>
  );
}
