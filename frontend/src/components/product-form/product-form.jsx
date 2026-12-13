import { useEffect, useState } from "react";
import { getProducts } from "../../services/inventory-api";
import { addInventory, updateInventory } from "../../services/private-inventory-api";
import "./product-form.css";
import "./product-form-mobile.css";

export default function ProductForm({ product, onClose, onSaved }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(!product);
  const [catalogError, setCatalogError] = useState("");
  const [productId, setProductId] = useState("");
  const [search, setSearch] = useState("");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [quantity, setQuantity] = useState(String(product?.quantity ?? 0));
  const [pallets, setPallets] = useState(String(product?.pallet_count ?? 0));
  const [units, setUnits] = useState(String(product?.units_per_pallet ?? 1));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (product) return;
    const controller = new AbortController();
    getProducts(controller.signal).then(rows => {
      if (!controller.signal.aborted) { setCatalog(rows); setCatalogLoading(false); }
    }).catch(err => {
      if (!controller.signal.aborted) { setCatalogError(err instanceof Error ? err.message : "Catalog failed to load."); setCatalogLoading(false); }
    });
    return () => controller.abort();
  }, [product]);

  function selectProduct(id) {
    setProductId(id);
    const selected = catalog.find(item => String(item.id) === id);
    if (selected) {
      setPrice(String(selected.price));
      setUnits(String(Math.max(1, selected.units_per_pallet)));
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if ((!product && !productId) || [price, quantity, pallets, units].some(v => v.trim() === "")) {
      setError("Complete every field."); return;
    }
    const values = { price: Number(price), quantity: Number(quantity), pallet_count: Number(pallets), units_per_pallet: Number(units) };
    if (!Number.isFinite(values.price) || values.price < 0 || ![values.quantity, values.pallet_count, values.units_per_pallet].every(Number.isSafeInteger) || values.quantity < 0 || values.pallet_count < 0 || values.units_per_pallet < 1 || values.pallet_count * values.units_per_pallet > values.quantity) {
      setError("Use valid non-negative stock values. Pallet units cannot exceed total stock."); return;
    }
    setBusy(true);
    try {
      if (product) await updateInventory(product.id, values);
      else await addInventory(Number(productId), values);
      onSaved();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save inventory."); }
    finally { setBusy(false); }
  }

  const term = search.trim().toLowerCase();
  const options = catalog.filter(p => String(p.id) === productId || [p.name,p.sku,p.brand ?? ""].some(v => v.toLowerCase().includes(term)));
  return <section className="af-product-form" aria-labelledby="af-product-form-title">
    <div className="af-product-form-heading"><div><h2 id="af-product-form-title">{product ? "Edit inventory" : "Add catalog product"}</h2><p>{product ? product.name : "Choose an existing catalog item and enter your own stock."}</p></div></div>
    <form onSubmit={submit}>
      {!product && <><label>Find catalog product<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, SKU or brand" disabled={busy || catalogLoading}/></label>
      <label>Catalog product<select value={productId} onChange={e => selectProduct(e.target.value)} required disabled={busy || catalogLoading || Boolean(catalogError)}><option value="">{catalogLoading ? "Loading catalog…" : "Select product"}</option>{options.map(p => <option key={p.id} value={p.id}>{p.name} — {p.sku}</option>)}</select></label></>}
      <div className="af-product-form-fields">
        <label>Unit price ($)<input type="number" min="0" max="9999999999.99" step="0.01" required value={price} onChange={e => setPrice(e.target.value)} disabled={busy}/></label>
        <label>Total stock (units)<input type="number" min="0" max="2147483647" step="1" required value={quantity} onChange={e => setQuantity(e.target.value)} disabled={busy}/></label>
        <label>Full pallets<input type="number" min="0" max="2147483647" step="1" required value={pallets} onChange={e => setPallets(e.target.value)} disabled={busy}/></label>
        <label>Units per pallet<input type="number" min="1" max="2147483647" step="1" required value={units} onChange={e => setUnits(e.target.value)} disabled={busy}/></label>
      </div>
      <p className="af-product-form-help">Total stock includes units on pallets. Pallet units must not exceed total stock.</p>
      {(catalogError || error) && <p className="af-product-form-error" role="alert">{catalogError || error}</p>}
      <div className="af-product-form-actions"><button type="button" onClick={onClose} disabled={busy}>Cancel</button><button type="submit" disabled={busy || catalogLoading || Boolean(catalogError)}>{busy ? "Saving…" : product ? "Save changes" : "Add to inventory"}</button></div>
    </form>
  </section>;
}
