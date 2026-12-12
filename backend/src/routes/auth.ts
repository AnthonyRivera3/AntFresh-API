import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
    if (!req.user) {
        res.status(401).json({ message: "Authentication required." });
        return;
    }
    res.status(200).json({ user: { id: req.user.id, email: req.user.email ?? null } });
});

export default router;
