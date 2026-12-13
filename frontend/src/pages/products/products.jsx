import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RefreshCw, Search, Plus } from "lucide-react";
import useInventory from "../../hooks/use-inventory.jsx";
import ProductTable from "../../components/product-table/product-table.jsx";
import ProductForm from "../../components/product-form/product-form.jsx";
import DeleteConfirmation from "../../components/delete-confirmation/delete-confirmation.jsx";
import InventoryStatus from "../../components/inventory-status/inventory-status.jsx";
import { departmentName, LOW_STOCK_THRESHOLD } from "../../lib/inventory";
import "./products.css";
import "./products-mobile.css";

const PAGE_SIZE = 25;
const views = {
  all: { title: "My Inventory", description: "Manage your private business inventory." },
  pallets: { title: "Pallet inventory", description: "Review products with pallets available and units per pallet." },
  low: { title: "Low stock", description: `Review products with ${LOW_STOCK_THRESHOLD} units or fewer, including out-of-stock products.` },
};

export default function Products({ mode = "all" }) {
  const { products, departments, loading, error, refresh } = useInventory();
  const [params, setParams] = useSearchParams();
  const department = params.get("department") ?? "";
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState("");
  const startEdit = product => { setNotice(""); setEditor({ product }); };
  const startDelete = product => { setNotice(""); setDeleting(product); };
  const finish = message => { setEditor(null); setDeleting(null); setNotice(message); refresh(); };
  const editing = Boolean(editor || deleting);
  const view = views[mode] ?? views.all;
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(p => {
      if (mode === "pallets" && p.pallet_count === 0) return false;
      if (mode === "low" && p.quantity > LOW_STOCK_THRESHOLD) return false;
      if (department && String(p.department_id) !== department) return false;
      if (status === "in" && p.quantity <= LOW_STOCK_THRESHOLD) return false;
      if (status === "low" && (p.quantity === 0 || p.quantity > LOW_STOCK_THRESHOLD)) return false;
      if (status === "out" && p.quantity !== 0) return false;
      return !term || [p.name, p.sku, p.brand ?? "", departmentName(p, departments)].some(value => value.toLowerCase().includes(term));
    });
  }, [products, departments, mode, department, search, status]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const first = (current - 1) * PAGE_SIZE;
  const changeDepartment = value => {
    const next = new URLSearchParams(params);
    if (value) next.set("department", value); else next.delete("department");
    setParams(next); setPage(1);
  };

  return <section className="af-products-page">
    <div className="af-products-heading"><div><span>BUSINESS WORKSPACE</span><h1>{view.title}</h1><p>{view.description}</p></div><div className="af-products-heading-actions"><button type="button" className="af-products-refresh" onClick={refresh} disabled={loading || editing}><RefreshCw size={17} /> Refresh</button>{mode === "all" && <button type="button" className="af-products-add" disabled={loading || Boolean(error) || editing} onClick={() => { setNotice(""); setEditor({ product: null }); }}><Plus size={17}/> Add product</button>}</div></div>
    <div className="af-products-note">Private inventory · Only records owned by your account are shown. Add items from the shared catalog.</div>
    {notice && <p className="af-products-note" role="status">{notice}</p>}
    {editor && <ProductForm key={editor.product?.id ?? "new"} product={editor.product} onClose={() => setEditor(null)} onSaved={() => finish("Inventory saved.")}/> }
    {deleting && <DeleteConfirmation key={deleting.id} product={deleting} onClose={() => setDeleting(null)} onDeleted={() => finish("Inventory record removed.")}/> }
    {loading || error ? <InventoryStatus loading={loading} error={error} refresh={refresh} /> : <div className="af-products-panel">
      <div className="af-products-filters">
        <label className="af-products-search"><span>Search products</span><div><Search size={17} /><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Name, brand or SKU" /></div></label>
        <label><span>Department</span><select value={department} onChange={e => changeDepartment(e.target.value)}><option value="">All departments</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label><span>Stock status</span><select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All stock levels</option>{mode !== "low" && <option value="in">In stock</option>}<option value="low">Low stock</option><option value="out">Out of stock</option></select></label>
      </div>
      <div className="af-products-count" role="status">{filtered.length} of {products.length} products</div>
      <ProductTable products={filtered.slice(first, first + PAGE_SIZE)} departments={departments} onEdit={mode === "all" && !editing ? startEdit : undefined} onDelete={mode === "all" && !editing ? startDelete : undefined} />
      <div className="af-products-pagination"><span>{filtered.length ? `${first + 1}–${Math.min(first + PAGE_SIZE, filtered.length)} of ${filtered.length}` : "0 products"}</span><div><button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pageCount}</span><button type="button" disabled={current === pageCount} onClick={() => setPage(current + 1)}>Next</button></div></div>
    </div>}
  </section>;
}
