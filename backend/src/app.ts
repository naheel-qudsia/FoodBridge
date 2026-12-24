
import cors from "cors";
import express from "express";
import helmet from "helmet";

import corsOptions from "./config/cors";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";

import { authRouter } from "./modules/auth/auth.routes";
import { usersRouter } from "./modules/users/users.routes";
import { businessesRouter } from "./modules/businesses/businesses.routes";
import { receivingOrganizationsRouter } from "./modules/receiving-organizations/receiving-organizations.routes";

export const app = express();

// Global middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "foodbridge-backend" });
});

// Authentication routes
app.use("/api/auth", authRouter);

// Profile routes
app.use("/api/users", usersRouter);
app.use("/api/businesses", businessesRouter);
app.use("/api/receiving-organizations", receivingOrganizationsRouter);

// Handle unknown routes
app.use(notFoundHandler);

// Handle errors
app.use(errorHandler);

export default app;
