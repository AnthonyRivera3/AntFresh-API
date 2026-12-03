
import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables } from "../types/database.types.js";

const router = Router();

type Department = Tables<"departments">;
type Product = Tables<"products">;

// GET all departments
router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("departments")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to retrieve departments"
        });
        return;
    }

    const departments: Department[] = data;

    res.status(200).json(departments);
});

// GET all products belonging to a department
router.get("/:id/products", async (req, res) => {
    const id = Number(req.params.id);

    if (
        !/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        id > 2147483647
    ) {
        res.status(400).json({
            error: "Department ID must be a valid positive integer"
        });
        return;
    }

    // Verify that the department exists
    const {
        data: department,
        error: departmentError
    } = await supabase
        .from("departments")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (departmentError) {
        console.error(departmentError.message);

        res.status(500).json({
            error: "Failed to retrieve department"
        });
        return;
    }

    if (!department) {
        res.status(404).json({
            error: "Department not found"
        });
        return;
    }

    // Retrieve products belonging to the department
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("department_id", id)
        .order("id", { ascending: true });

    if (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to retrieve department products"
        });
        return;
    }

    const products: Product[] = data;

    res.status(200).json({
        department,
        product_count: products.length,
        products
    });
});

// GET an individual department by ID
router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (
        !/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        id > 2147483647
    ) {
        res.status(400).json({
            error: "Department ID must be a valid positive integer"
        });
        return;
    }

    const { data, error } = await supabase
        .from("departments")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to retrieve department"
        });
        return;
    }

    if (!data) {
        res.status(404).json({
            error: "Department not found"
        });
        return;
    }

    const department: Department = data;

    res.status(200).json(department);
});

export default router;
