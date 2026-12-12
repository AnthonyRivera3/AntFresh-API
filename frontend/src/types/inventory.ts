export interface Department {
  id: number;
  name: string;
  description?: string | null;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  brand: string | null;
  price: number;
  quantity: number;
  pallet_count: number;
  units_per_pallet: number;
  department_id: number;
  departments?: { id: number; name: string } | null;
}
