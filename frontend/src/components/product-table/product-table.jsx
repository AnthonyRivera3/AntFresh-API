import { PackageSearch } from "lucide-react";
import { currency, wholeNumber, departmentName, stockStatus } from "../../lib/inventory";
import "./product-table.css";
import "./product-table-mobile.css";

export default function ProductTable({ products, departments, onEdit, onDelete }) {
  if (!products.length) return <div className="af-product-empty"><PackageSearch size={30} /><h3>No products found</h3><p>Add a catalog product to your inventory or change your filters.</p></div>;
  return (
    <div className="af-product-table-scroll" tabIndex={0} role="region" aria-label="Scrollable product inventory table">
      <table className="af-product-table">
        <thead><tr>{["Product / SKU", "Department", "Unit price", "Units", "Pallets", "Units / pallet", "Stock status", ...(onEdit || onDelete ? ["Actions"] : [])].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{products.map(product => {
          const status = stockStatus(product.quantity);
          return <tr key={product.id}>
            <td><strong>{product.name}</strong><small>{[product.brand, product.sku].filter(Boolean).join(" · ")}</small></td>
            <td>{departmentName(product, departments)}</td>
            <td>{currency.format(product.price)}</td>
            <td>{wholeNumber.format(product.quantity)}</td>
            <td>{wholeNumber.format(product.pallet_count)}</td>
            <td>{wholeNumber.format(product.units_per_pallet)}</td>
            <td><span className={`af-stock-status af-stock-${status === "In stock" ? "in" : status === "Low stock" ? "low" : "out"}`}>{status}</span></td>
            {(onEdit || onDelete) && <td><div className="af-product-row-actions">{onEdit && <button type="button" aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)}>Edit</button>}{onDelete && <button type="button" aria-label={`Remove ${product.name}`} onClick={() => onDelete(product)}>Remove</button>}</div></td>}
          </tr>;
        })}</tbody>
      </table>
    </div>
  );
}
