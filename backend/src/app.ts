import express from "express";
import "dotenv/config";

import productsRouter from "./routes/products.js";
import departmentsRouter from "./routes/departments.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to AntFresh-API!",
        status: "running"
    });
});

app.use("/api/products", productsRouter);
app.use("/api/departments", departmentsRouter);

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(
            `AntFresh-API running on http://localhost:${PORT}`
        );
    });
}

export default app;