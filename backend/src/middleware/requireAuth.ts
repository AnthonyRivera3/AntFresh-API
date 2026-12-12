import type { RequestHandler } from "express";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import "dotenv/config";

declare global {
    namespace Express {
        interface Request {
            user?: User;
            accessToken?: string;
        }
    }
}

let verifier: SupabaseClient | undefined;
function getVerifier() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error("Missing server authentication configuration.");
    verifier ??= createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    return verifier;
}

export const requireAuth: RequestHandler = async (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    const match = /^Bearer\s+([^\s]+)$/i.exec(req.get("Authorization") ?? "");
    if (!match?.[1]) {
        res.status(401).json({ message: "A valid Bearer access token is required." });
        return;
    }
    const token = match[1];
    // Supabase access tokens are JWTs. Reject obviously malformed tokens locally.
    if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
        res.status(401).json({ message: "Invalid or expired access token." });
        return;
    }
    try {
        const { data, error } = await getVerifier().auth.getUser(token);
        if (error) {
            const status = error.status;
            if (status === 429 || status === 0 || (status !== undefined && status >= 500) || error.name === "AuthRetryableFetchError") {
                res.status(503).json({ message: "Authentication service temporarily unavailable." });
            } else {
                res.status(401).json({ message: "Invalid or expired access token." });
            }
            return;
        }
        if (!data.user) {
            res.status(401).json({ message: "Invalid or expired access token." });
            return;
        }
        req.user = data.user;
        req.accessToken = token;
        next();
    } catch {
        // Never print tokens or secrets, and never run protected routes after a verification failure.
        res.status(503).json({ message: "Authentication service temporarily unavailable." });
    }
};
