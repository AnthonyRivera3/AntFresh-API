
import express from "express";
import "dotenv/config";
import cors from "cors";
import authRouter from "./routes/auth.js";

import productsRouter from "./routes/products.js";
import departmentsRouter from "./routes/departments.js";

import { requestLogger } from "./middleware/requestLogger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import inventoryRouter from "./routes/inventory.js";

const app = express();

const PORT = Number(process.env.PORT || 5000);

// CORS allowlist
const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// Global middleware
app.use(requestLogger);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(null, false);
            }
        },
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "x-api-key"
        ]
    })
);

app.use(express.json());

// Welcome endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to AntFresh-API!",
        status: "running"
    });
});

// API routes
app.use("/api/products", productsRouter);
app.use("/api/departments", departmentsRouter);
app.use("/api/auth", authRouter);
app.use("/api/inventory", inventoryRouter);

// Handle nonexistent routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

// Start the local development server
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(
            `AntFresh-API running on http://localhost:${PORT}`
        );
    });
}

export default app;