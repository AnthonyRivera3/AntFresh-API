import { Router } from "express";
import { supabase } from "../config/supabase.js";
import type { Tables } from "../types/database.types.js";

const router = Router();

type Department = Tables<"departments">;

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

export default router;