import express, { type Request, type Response } from "express";
import cors from "cors";

const app = express();
const PORT: number = Number(process.env.PORT) || 4000;
const FRONT_URL: string = process.env.FRONT_URL ?? "http://localhost:3000";

app.use(cors({ origin: FRONT_URL }));
app.use(express.json());

// Route de test pour vérifier que l'API répond
app.get("/api/health", (_req: Request, res: Response<{ status: string }>) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`API lancée sur http://localhost:${PORT}`);
});
