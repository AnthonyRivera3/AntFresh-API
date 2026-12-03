import express from "express";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to AntFresh-API!",
    status: "running"
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`AntFresh-API running on http://localhost:${PORT}`);
  });
}

export default app;