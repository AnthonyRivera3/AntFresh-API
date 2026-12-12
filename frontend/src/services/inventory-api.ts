import type { Department, Product } from "../types/inventory";

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Unexpected API record format.");
  }
  return value as Record<string, unknown>;
}

function rows(payload: unknown, key: string): unknown[] {
  if (Array.isArray(payload)) return payload;
  const object = asRecord(payload);
  for (const value of [object[key], object.data]) {
    if (Array.isArray(value)) return value;
  }
  throw new Error(`Unexpected ${key} response: expected a list.`);
}

function numberField(value: unknown, name: string, integer = true): number {
  const n = typeof value === "number" || (typeof value === "string" && value.trim() !== "")
    ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < 0 || (integer && !Number.isSafeInteger(n))) {
    throw new Error(`Invalid ${name} in API response.`);
  }
  return n;
}

function stringField(value: unknown, name: string): string {
  if (typeof value !== "string") throw new Error(`Invalid ${name} in API response.`);
  return value;
}

export function parseProducts(payload: unknown): Product[] {
  return rows(payload, "products").map(value => {
    const p = asRecord(value);
    const department = p.departments == null ? null : asRecord(p.departments);
    return {
      id: numberField(p.id, "id"),
      sku: stringField(p.sku, "sku"),
      name: stringField(p.name, "name"),
      brand: p.brand == null ? null : stringField(p.brand, "brand"),
      price: numberField(p.price, "price", false),
      quantity: numberField(p.quantity, "quantity"),
      pallet_count: numberField(p.pallet_count, "pallet_count"),
      units_per_pallet: numberField(p.units_per_pallet, "units_per_pallet"),
      department_id: numberField(p.department_id, "department_id"),
      departments: department ? {
        id: numberField(department.id, "department id"),
        name: stringField(department.name, "department name"),
      } : null,
    };
  });
}

export function parseDepartments(payload: unknown): Department[] {
  return rows(payload, "departments").map(value => {
    const d = asRecord(value);
    return {
      id: numberField(d.id, "department id"),
      name: stringField(d.name, "department name"),
      description: typeof d.description === "string" ? d.description : null,
    };
  });
}

async function request(path: string, signal?: AbortSignal): Promise<unknown> {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  if (!base) throw new Error("Set VITE_API_URL in frontend/.env and restart Vite.");
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Cannot reach the API. Check the backend, API URL and browser CORS configuration.");
  }
  if (!response.ok) throw new Error(`API request failed (HTTP ${response.status}).`);
  return response.json();
}

// Public Project 4 catalog only. Do not send a shared API key from a browser.
export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  return parseProducts(await request("/api/products", signal));
}

export async function getDepartments(signal?: AbortSignal): Promise<Department[]> {
  return parseDepartments(await request("/api/departments", signal));
}
