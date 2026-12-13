import { authenticatedRequest } from "./auth-api";
import { parseProducts } from "./inventory-api";
import type { Product } from "../types/inventory";

export interface StockValues {
  price: number;
  quantity: number;
  pallet_count: number;
  units_per_pallet: number;
}

async function request(path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await authenticatedRequest(path, init);
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof body?.message === "string" ? body.message : `Inventory request failed (HTTP ${response.status}).`);
  }
  return body;
}

export async function getPrivateInventory(signal?: AbortSignal): Promise<Product[]> {
  return parseProducts(await request("/api/inventory", { signal }));
}

export async function addInventory(productId: number, values: StockValues) {
  return request("/api/inventory", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, product_id: productId })
  });
}

export async function updateInventory(id: number, values: StockValues) {
  return request(`/api/inventory/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values)
  });
}

export async function deleteInventory(id: number) {
  return request(`/api/inventory/${id}`, { method: "DELETE" });
}
