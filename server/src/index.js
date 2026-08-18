import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { login } from "./controllers/authController.js";
import { getCurrentConfig, publishConfig } from "./controllers/configController.js";
import { createLead, listLeads } from "./controllers/leadController.js";
import { requireOwner } from "./middleware/auth.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors({
  origin: process.env.CLIENT_ORIGIN?.split(",").map((x) => x.trim()) || "*"
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.post("/api/auth/login", login);
app.get("/api/config", getCurrentConfig);
app.post("/api/leads", createLead);
app.get("/api/leads", requireOwner, listLeads);
app.put("/api/config", requireOwner, publishConfig);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error." });
});

connectDB()
  .then(() => app.listen(port, () => console.log(`API listening on http://localhost:${port}`)))
  .catch((err) => {
    console.error("Startup failed:", err);
    process.exit(1);
  });
