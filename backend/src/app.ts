import express from "express";
import "dotenv/config";

import productsRouter from "./routes/products.js";
import departmentsRouter from "./routes/departments.js";

import { requestLogger } from "./middleware/requestLogger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

const PORT = Number(process.env.PORT || 5000);

// Global middleware
app.use(requestLogger);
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