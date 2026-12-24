import cors from "cors";
import express from "express";
import helmet from "helmet";
import corsOptions from "./config/cors";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { authRouter } from "./modules/auth/auth.routes";
import { categoriesRouter } from "./modules/food-categories/categories.routes";
import { listingsRouter } from "./modules/food-listings/listings.routes";
import { unitsRouter } from "./modules/measurement-units/units.routes";

export const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Quick check that the server is alive: open http://localhost:3000/api/health
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "foodbridge-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/units", unitsRouter);
app.use("/api/food-listings", listingsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
