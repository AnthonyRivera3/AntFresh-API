
import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables, TablesUpdate } from "../types/database.types.js";
import { validateProduct } from "../validation/productValidation.js";
import { HttpError } from "../errors/HttpError.js";
import { requireApiKey } from "../middleware/requireApiKey.js";

const router = Router();

type Product = Tables<"products">;
type Department = Tables<"departments">;

type ProductWithDepartment = Product & {
  departments: Pick<Department, "id" | "name"> | null;
};

// Handle Supabase database errors
function handleProductDatabaseError(error: {
  code: string;
  message: string;
}): never {
  // Unique constraint violation
  if (error.code === "23505") {
    throw new HttpError(409, "A product with this SKU already exists");
  }

  // Foreign key constraint violation
  if (error.code === "23503") {
    throw new HttpError(400, "The specified department does not exist");
  }

  // Invalid database values
  if (
    error.code === "23514" ||
    error.code === "23502" ||
    error.code === "22003"
  ) {
    throw new HttpError(400, "Product data violates database requirements");
  }

  throw new HttpError(500, "An unexpected database error occurred", error);
}

// GET all products with optional filters
router.get("/", async (req, res) => {
  const { department, sku, brand, stock, sort, order } = req.query;

  // Validate text filters
  for (const value of [department, sku, brand]) {
    if (value !== undefined && (typeof value !== "string" || !value.trim())) {
      throw new HttpError(400, "Filters must be nonempty strings");
    }
  }

  // Validate stock filter
  if (
    stock !== undefined &&
    stock !== "low" &&
    stock !== "out" &&
    stock !== "available"
  ) {
    throw new HttpError(400, "Stock must be low, out, or available");
  }

  // Validate sorting column
  if (
    sort !== undefined &&
    sort !== "id" &&
    sort !== "name" &&
    sort !== "price" &&
    sort !== "quantity" &&
    sort !== "pallet_count"
  ) {
    throw new HttpError(400, "Invalid sorting field");
  }

  // Validate sorting direction
  if (order !== undefined && order !== "asc" && order !== "desc") {
    throw new HttpError(400, "Order must be asc or desc");
  }

  // Establish the initial database query
  let query = supabase
    .from("products")
    .select("*, departments!inner(id, name)");

  // Filter by department name
  if (typeof department === "string") {
    query = query.eq("departments.name", department.trim());
  }

  // Filter by SKU
  if (typeof sku === "string") {
    query = query.eq("sku", sku.trim().toUpperCase());
  }

  // Filter by brand
  if (typeof brand === "string") {
    query = query.eq("brand", brand.trim());
  }

  // Filter by stock availability
  if (stock === "low") {
    query = query.gte("quantity", 1).lte("quantity", 10);
  }

  if (stock === "out") {
    query = query.eq("quantity", 0);
  }

  if (stock === "available") {
    query = query.gt("quantity", 0);
  }

  // Sort the results
  const sortColumn = sort ?? "id";
  const ascending = order !== "desc";

  query = query.order(sortColumn, { ascending });

  // Execute the completed query
  const { data, error } = await query;

  if (error) {
    throw new HttpError(500, "Failed to retrieve products", error);
  }

  const products: ProductWithDepartment[] = data;

  res.status(200).json(products);
});

// GET an individual product by ID
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  // Validate the product ID
  if (
    !/^[1-9]\d*$/.test(req.params.id) ||
    !Number.isInteger(id) ||
    id > 2147483647
  ) {
    throw new HttpError(
      400,
      "Product ID must be a valid positive integer",
    );
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, departments!inner(id, name)")
    .eq("id", id)
    .maybeSingle();

  // Handle database errors
  if (error) {
    throw new HttpError(500, "Failed to retrieve product", error);
  }

  // Handle nonexistent products
  if (!data) {
    throw new HttpError(404, "Product not found");
  }

  const product: ProductWithDepartment = data;

  res.status(200).json(product);
});

// POST - Create a new supermarket product
router.post("/", requireApiKey, async (req, res) => {
  const validation = validateProduct(req.body);

  // Reject invalid product information
  if (!validation.valid) {
    throw new HttpError(400, validation.error);
  }

  // Insert the validated product into Supabase
  const { data, error } = await supabase
    .from("products")
    .insert(validation.product)
    .select("*, departments!inner(id, name)")
    .single();

  // Handle database errors
  if (error) {
    handleProductDatabaseError(error);
  }

  const product: ProductWithDepartment = data;

  // Return the newly created product
  res.status(201).json({
    message: "Product created successfully",
    product,
  });
});

// PUT - Update an existing supermarket product
router.put("/:id", requireApiKey, async (req, res) => {
  const rawId = req.params.id;

  // Validate the product ID type and format
  if (
    typeof rawId !== "string" ||
    !/^[1-9]\d*$/.test(rawId)
  ) {
    throw new HttpError(
      400,
      "Product ID must be a valid positive integer",
    );
  }

  // Convert the validated ID into a number
  const id = Number(rawId);

  // Validate the PostgreSQL integer range
  if (!Number.isInteger(id) || id > 2147483647) {
    throw new HttpError(
      400,
      "Product ID must be a valid positive integer",
    );
  }

  // Validate the updated product information
  const validation = validateProduct(req.body);

  if (!validation.valid) {
    throw new HttpError(400, validation.error);
  }

  // Create a typed update object
  const updatedProduct: TablesUpdate<"products"> = {
    ...validation.product,
    updated_at: new Date().toISOString(),
  };

  // Update the specified product
  const { data, error } = await supabase
    .from("products")
    .update(updatedProduct)
    .eq("id", id)
    .select("*, departments!inner(id, name)")
    .maybeSingle();

  // Handle database errors
  if (error) {
    handleProductDatabaseError(error);
  }

  // Handle nonexistent products
  if (!data) {
    throw new HttpError(404, "Product not found");
  }

  const product: ProductWithDepartment = data;

  res.status(200).json({
    message: "Product updated successfully",
    product,
  });
});

// DELETE - Remove an existing supermarket product
router.delete("/:id", requireApiKey, async (req, res) => {
  const rawId = req.params.id;

  // Validate the product ID type and format
  if (
    typeof rawId !== "string" ||
    !/^[1-9]\d*$/.test(rawId)
  ) {
    throw new HttpError(
      400,
      "Product ID must be a valid positive integer",
    );
  }

  // Convert the validated ID into a number
  const id = Number(rawId);

  // Validate the PostgreSQL integer range
  if (!Number.isInteger(id) || id > 2147483647) {
    throw new HttpError(
      400,
      "Product ID must be a valid positive integer",
    );
  }

  // Delete only the specified product
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();

  // Handle database errors
  if (error) {
    handleProductDatabaseError(error);
  }

  // Handle nonexistent products
  if (!data) {
    throw new HttpError(404, "Product not found");
  }

  const deletedProduct: Product = data;

  res.status(200).json({
    message: "Product deleted successfully",
    product: deletedProduct,
  });
});

export default router;
