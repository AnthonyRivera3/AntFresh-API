
import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables } from "../types/database.types.js";

const router = Router();

type Product = Tables<"products">;
type Department = Tables<"departments">;

type ProductWithDepartment = Product & {
    departments: Pick<Department, "id" | "name"> | null;
};

// GET all products with optional filters
router.get("/", async (req, res) => {
    const {
        department,
        sku,
        brand,
        stock,
        sort,
        order
    } = req.query;

    // Validate text filters
    for (const value of [department, sku, brand]) {
        if (
            value !== undefined &&
            (typeof value !== "string" || !value.trim())
        ) {
            res.status(400).json({
                error: "Filters must be nonempty strings"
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
            error: "Stock must be low, out, or available"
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
            error: "Invalid sorting field"
        });
        return;
    }

    // Validate sorting direction
    if (
        order !== undefined &&
        order !== "asc" &&
        order !== "desc"
    ) {
        res.status(400).json({
            error: "Order must be asc or desc"
        });
        return;
    }

    // Establish the initial database query
    let query = supabase
        .from("products")
        .select("*, departments!inner(id, name)");

    // Filter by department name
    if (typeof department === "string") {
        query = query.eq(
            "departments.name",
            department.trim()
        );
    }

    // Filter by SKU
    if (typeof sku === "string") {
        query = query.eq(
            "sku",
            sku.trim().toUpperCase()
        );
    }

    // Filter by brand
    if (typeof brand === "string") {
        query = query.eq("brand", brand.trim());
    }

    // Filter by stock availability
    if (stock === "low") {
        query = query
            .gte("quantity", 1)
            .lte("quantity", 10);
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
            error: "Failed to retrieve products"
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
            error: "Product ID must be a valid positive integer"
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
            error: "Failed to retrieve product"
        });
        return;
    }

    if (!data) {
        res.status(404).json({
            error: "Product not found"
        });
        return;
    }

    const product: ProductWithDepartment = data;

    res.status(200).json(product);
});

export default router;
