import { Link } from "react-router-dom";
import { Package, Boxes, DollarSign, TriangleAlert, ArrowRight } from "lucide-react";
import StatisticsCard from "../../components/statistics-card/statistics-card.jsx";
import ProductTable from "../../components/product-table/product-table.jsx";
import InventoryStatus from "../../components/inventory-status/inventory-status.jsx";
import useInventory from "../../hooks/use-inventory.jsx";
import { inventoryStats, currency, wholeNumber, LOW_STOCK_THRESHOLD } from "../../lib/inventory";
import "./dashboard.css";
import "./dashboard-mobile.css";

export default function Dashboard() {
  const { products, departments, loading, error, refresh } = useInventory();
  const totals = inventoryStats(products);
  const stats = [
    { icon: Package, label: "Total products", description: "Catalog product records", value: wholeNumber.format(totals.products) },
    { icon: DollarSign, label: "Inventory value", description: "Unit price × quantity", value: currency.format(totals.value) },
    { icon: Boxes, label: "Total pallets", description: "Recorded pallet count", value: wholeNumber.format(totals.pallets) },
    { icon: TriangleAlert, label: "Low stock", description: `${LOW_STOCK_THRESHOLD} units or fewer`, value: wholeNumber.format(totals.lowStock) },
  ];
  return (
    <section className="af-dashboard" aria-labelledby="af-dashboard-title">
      <div className="af-dashboard-heading"><div><span>BUSINESS WORKSPACE</span><h1 id="af-dashboard-title">Inventory overview</h1><p>Monitor products, departments and stock levels in one place.</p></div><Link to="/dashboard/products" className="af-dashboard-action">View products <ArrowRight size={17} /></Link></div>
      <div className="af-dashboard-preview-note">Shared Project 4 catalog · Live, read-only data. You are signed in; private business inventory will be enabled in the next phase.</div>
      {loading || error ? <InventoryStatus loading={loading} error={error} refresh={refresh} /> : <>
        <div className="af-dashboard-stats">{stats.map(stat => <StatisticsCard key={stat.label} {...stat} />)}</div>
        <div className="af-dashboard-panel">
          <div className="af-dashboard-panel-heading"><div><h2>Product inventory</h2><p>Showing {Math.min(products.length, 5)} of {products.length} catalog records.</p></div><Link to="/dashboard/products">All products <ArrowRight size={15} /></Link></div>
          <ProductTable products={products.slice(0, 5)} departments={departments} />
        </div>
      </>}
    </section>
  );
}
