import type { Department, Product } from "../types/inventory";

// UI convention for this prototype, not a database constraint.
export const LOW_STOCK_THRESHOLD = 20;
export const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const wholeNumber = new Intl.NumberFormat("en-US");

export function departmentName(product: Product, departments: Department[]): string {
  return product.departments?.name ?? departments.find(d => d.id === product.department_id)?.name ?? `Department #${product.department_id}`;
}

export function stockStatus(quantity: number) {
  return quantity === 0 ? "Out of stock" : quantity <= LOW_STOCK_THRESHOLD ? "Low stock" : "In stock";
}

export function inventoryStats(products: Product[]) {
  return products.reduce((stats, p) => ({
    products: stats.products + 1,
    units: stats.units + p.quantity,
    value: stats.value + p.price * p.quantity,
    pallets: stats.pallets + p.pallet_count,
    lowStock: stats.lowStock + Number(p.quantity <= LOW_STOCK_THRESHOLD),
  }), { products: 0, units: 0, value: 0, pallets: 0, lowStock: 0 });
}
