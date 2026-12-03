import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables } from "../types/database.types.js";
import { validateProduct } from "../validation/productValidation.js";
import type { TablesUpdate } from "../types/database.types.js";
import type { Response } from "express";

const router = Router();

type Product = Tables<"products">;
type Department = Tables<"departments">;

type ProductWithDepartment = Product & {
  departments: Pick<Department, "id" | "name"> | null;
};

function handleProductDatabaseError(
  res: Response,
  error: { code: string; message: string },
): void {
  // Unique constraint violation
  if (error.code === "23505") {
    res.status(409).json({
      error: "A product with this SKU already exists",
    });
    return;
  }

  // Foreign key constraint violation
  if (error.code === "23503") {
    res.status(400).json({
      error: "The specified department does not exist",
    });
    return;
  }

  // Invalid database values
  if (
    error.code === "23514" ||
    error.code === "23502" ||
    error.code === "22003"
  ) {
    res.status(400).json({
      error: "Product data violates database requirements",
    });
    return;
  }

  console.error(error.message);

  res.status(500).json({
    error: "An unexpected database error occurred",
  });
}
// GET all products with optional filters
router.get("/", async (req, res) => {
  const { department, sku, brand, stock, sort, order } = req.query;

  // Validate text filters
  for (const value of [department, sku, brand]) {
    if (value !== undefined && (typeof value !== "string" || !value.trim())) {
      res.status(400).json({
        error: "Filters must be nonempty strings",
      });
      return;
    }
  }

  // Validate stock filter
  if (
    stock !== undefined &&
    stock !== "low" &&
    stock !== "out" &&
    stock !== "available"
  ) {
    res.status(400).json({
      error: "Stock must be low, out, or available",
    });
    return;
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
    res.status(400).json({
      error: "Invalid sorting field",
    });
    return;
  }

  // Validate sorting direction
  if (order !== undefined && order !== "asc" && order !== "desc") {
    res.status(400).json({
      error: "Order must be asc or desc",
    });
    return;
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
    console.error(error.message);

    res.status(500).json({
      error: "Failed to retrieve products",
    });
    return;
  }

  const products: ProductWithDepartment[] = data;

  res.status(200).json(products);
});

// GET an individual product by ID
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (
    !/^[1-9]\d*$/.test(req.params.id) ||
    !Number.isInteger(id) ||
    id > 2147483647
  ) {
    res.status(400).json({
      error: "Product ID must be a valid positive integer",
    });
    return;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, departments!inner(id, name)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(error.message);

    res.status(500).json({
      error: "Failed to retrieve product",
    });
    return;
  }

  if (!data) {
    res.status(404).json({
      error: "Product not found",
    });
    return;
  }

  const product: ProductWithDepartment = data;

  res.status(200).json(product);
});



// POST - Create a new supermarket product
router.post("/", async (req, res) => {

    const validation = validateProduct(req.body);

    // Reject invalid product information
    if (!validation.valid) {
        res.status(400).json({
            error: validation.error
        });
        return;
    }

    // Insert the validated product into Supabase
    const { data, error } = await supabase
        .from("products")
        .insert(validation.product)
        .select("*, departments!inner(id, name)")
        .single();

    // Handle database errors
    if (error) {
        handleProductDatabaseError(res, error);
        return;
    }

    const product: ProductWithDepartment = data;

    // Return the newly created product
    res.status(201).json({
        message: "Product created successfully",
        product
    });
});



// PUT - Update an existing supermarket product
router.put("/:id", async (req, res) => {

    const id = Number(req.params.id);

    // Validate the product ID
    if (
        !/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        id > 2147483647
    ) {
        res.status(400).json({
            error: "Product ID must be a valid positive integer"
        });
        return;
    }

    // Validate the updated product information
    const validation = validateProduct(req.body);

    if (!validation.valid) {
        res.status(400).json({
            error: validation.error
        });
        return;
    }

    // Create a typed update object
    const updatedProduct: TablesUpdate<"products"> = {
        ...validation.product,
        updated_at: new Date().toISOString()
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
        handleProductDatabaseError(res, error);
        return;
    }

    // Handle nonexistent products
    if (!data) {
        res.status(404).json({
            error: "Product not found"
        });
        return;
    }

    const product: ProductWithDepartment = data;

    res.status(200).json({
        message: "Product updated successfully",
        product
    });
});



// DELETE - Remove an existing supermarket product
router.delete("/:id", async (req, res) => {

    const id = Number(req.params.id);

    // Validate the product ID
    if (
        !/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        id > 2147483647
    ) {
        res.status(400).json({
            error: "Product ID must be a valid positive integer"
        });
        return;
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
        handleProductDatabaseError(res, error);
        return;
    }

    // Handle nonexistent products
    if (!data) {
        res.status(404).json({
            error: "Product not found"
        });
        return;
    }

    const deletedProduct: Product = data;

    res.status(200).json({
        message: "Product deleted successfully",
        product: deletedProduct
    });
});

export default router;
