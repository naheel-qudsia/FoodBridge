import cors from "cors";
import express from "express";
import helmet from "helmet";
import corsOptions from "./config/cors";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { authRouter } from "./modules/auth/auth.routes";

export const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Quick check that the server is alive: open http://localhost:3000/api/health
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "foodbridge-backend" });
});

// KAN-114 only needs the auth routes. Other teammates add their routers below
// as their modules are merged (users, businesses, listings, ...).
app.use("/api/auth", authRouter);

app.use(notFoundHandler);
app.use(errorHandler);
