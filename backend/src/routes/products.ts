import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables } from "../types/database.types.js";

const router = Router();

type Product = Tables<"products">;

router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to retrieve products"
        });

        return;
    }

    const products: Product[] = data;

    res.status(200).json(products);
});

export default router;