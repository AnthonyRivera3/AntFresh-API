import { Router } from "express";
import type { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();
router.use(requireAuth);

// New client for each request. Never use the privileged secret key for these queries.
function userClient(req: Request) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key || !req.accessToken || !req.user) {
        throw new Error("Missing inventory authentication configuration.");
    }
    return createClient(url, key, {
        global: { headers: { Authorization: `Bearer ${req.accessToken}` } },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
}

const selection = "id,product_id,price,quantity,pallet_count,units_per_pallet,products!inner(sku,name,brand,department_id,departments(id,name))";

// A flat response preserves our existing frontend Product interface.
function flatten(row: unknown) {
    const r = row as { id: number; product_id: number; price: number; quantity: number; pallet_count: number; units_per_pallet: number; products: unknown };
    const raw = Array.isArray(r.products) ? r.products[0] : r.products;
    const p = raw as { sku: string; name: string; brand: string | null; department_id: number; departments: unknown };
    if (!p) throw new Error("Catalog relationship is unavailable.");
    return { id: r.id, product_id: r.product_id, sku: p.sku, name: p.name, brand: p.brand,
        price: r.price, quantity: r.quantity, pallet_count: r.pallet_count,
        units_per_pallet: r.units_per_pallet, department_id: p.department_id,
        departments: Array.isArray(p.departments) ? p.departments[0] ?? null : p.departments };
}

function parseId(value: unknown): number | null {
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
}

function validate(body: unknown, create: boolean) {
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Expected a JSON object.");
    const b = body as Record<string, unknown>;
    const fields = ["price", "quantity", "pallet_count", "units_per_pallet"];
    const allowed = create ? [...fields, "product_id"] : fields;
    if (Object.keys(b).some(k => !allowed.includes(k))) throw new Error("Unexpected field. Ownership and product identity cannot be supplied or changed.");
    const { price, quantity, pallet_count, units_per_pallet, product_id } = b;
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 9999999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 0.001) throw new Error("Price must be non-negative with at most two decimal places.");
    function integer(v: unknown, min: number): number {
        if (typeof v !== "number" || !Number.isSafeInteger(v) || v < min || v > 2147483647) throw new Error("Stock fields must be valid whole numbers; units per pallet must be at least 1.");
        return v;
    }
    const q = integer(quantity, 0), pallets = integer(pallet_count, 0), units = integer(units_per_pallet, 1);
    if (pallets * units > q) throw new Error("Pallet units cannot exceed total stock quantity.");
    const values = { price, quantity: q, pallet_count: pallets, units_per_pallet: units };
    if (create) {
        if (typeof product_id !== "number" || !Number.isSafeInteger(product_id) || product_id < 1) throw new Error("Choose a valid catalog product.");
        return { ...values, product_id };
    }
    return values;
}

function dbError(res: Response, error: { code?: string }) {
    switch (error.code) {
        case "23505": res.status(409).json({ message: "This catalog product is already in your inventory." }); return;
        case "23503": res.status(400).json({ message: "The selected catalog product does not exist." }); return;
        case "23514": case "23502": case "22003": case "22P02": res.status(400).json({ message: "Invalid inventory values." }); return;
        case "42501": res.status(403).json({ message: "Inventory operation forbidden." }); return;
        case "PGRST301": case "PGRST303": res.status(401).json({ message: "Invalid or expired access token." }); return;
        default: res.status(500).json({ message: "Inventory operation failed. Check backend and database configuration." });
    }
}

router.get("/", async (req, res) => {
    const db = userClient(req);
    const products: ReturnType<typeof flatten>[] = [];
    // Keyset pagination avoids PostgREST's default row limit and preserves order.
    let cursor = 0;
    while (true) {
        const { data, error } = await db.from("user_inventory").select(selection)
            .eq("user_id", req.user!.id).gt("id", cursor).order("id").limit(500);
        if (error) { dbError(res, error); return; }
        if (!data?.length) break;
        const batch = data.map(flatten);
        products.push(...batch);
        cursor = batch[batch.length - 1]!.id;
    }
    res.json({ products });
});

router.get("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) { res.status(400).json({ message: "Invalid inventory ID." }); return; }
    const { data, error } = await userClient(req).from("user_inventory").select(selection)
        .eq("id", id).eq("user_id", req.user!.id).maybeSingle();
    if (error) { dbError(res, error); return; }
    if (!data) { res.status(404).json({ message: "Inventory record not found." }); return; }
    res.json({ product: flatten(data) });
});

router.post("/", async (req, res) => {
    let values;
    try { values = validate(req.body, true); }
    catch (error) { res.status(400).json({ message: (error as Error).message }); return; }
    const { data, error } = await userClient(req).from("user_inventory")
        .insert({ ...values, user_id: req.user!.id }).select(selection).single();
    if (error) { dbError(res, error); return; }
    res.status(201).json({ product: flatten(data) });
});

router.put("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) { res.status(400).json({ message: "Invalid inventory ID." }); return; }
    let values;
    try { values = validate(req.body, false); }
    catch (error) { res.status(400).json({ message: (error as Error).message }); return; }
    const { data, error } = await userClient(req).from("user_inventory").update(values)
        .eq("id", id).eq("user_id", req.user!.id).select(selection).maybeSingle();
    if (error) { dbError(res, error); return; }
    if (!data) { res.status(404).json({ message: "Inventory record not found." }); return; }
    res.json({ product: flatten(data) });
});

router.delete("/:id", async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) { res.status(400).json({ message: "Invalid inventory ID." }); return; }
    const { data, error } = await userClient(req).from("user_inventory").delete()
        .eq("id", id).eq("user_id", req.user!.id).select("id").maybeSingle();
    if (error) { dbError(res, error); return; }
    if (!data) { res.status(404).json({ message: "Inventory record not found." }); return; }
    res.status(204).end();
});

export default router;
