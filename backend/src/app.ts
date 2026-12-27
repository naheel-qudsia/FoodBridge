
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
import { usersRouter } from "./modules/users/users.routes";
import { businessesRouter } from "./modules/businesses/businesses.routes";
import { receivingOrganizationsRouter } from "./modules/receiving-organizations/receiving-organizations.routes";
import { donationRequestsRouter } from "./modules/donation-requests/requests.routes";
import { collectionConfirmationsRouter } from "./modules/collection-confirmations/confirmations.routes";
import { messagesRouter } from "./modules/messages/messages.routes";
import { pickupsRouter } from "./modules/pickup-schedules/pickups.routes";
import { adminRouter } from "./modules/admin/admin.routes";

import { adminRouter } from "./modules/admin/admin.routes";
import { foodNeedsRouter } from "./modules/food-needs/needs.routes";
export const app = express();

// Global middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "foodbridge-backend",
  });
});

// Authentication routes
app.use("/api/auth", authRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/units", unitsRouter);
app.use("/api/food-listings", listingsRouter);

// Donation request routes
app.use("/api/requests", donationRequestsRouter);

// Collection confirmation routes
app.use(
  "/api/collection-confirmations",
  collectionConfirmationsRouter
);
// Messaging routes (request-based conversations)
app.use("/api/messages", messagesRouter);

// Pickup scheduling routes
app.use("/api/pickups", pickupsRouter);

// Profile routes
app.use("/api/users", usersRouter);
app.use("/api/businesses", businessesRouter);
app.use(
  "/api/receiving-organizations",
  receivingOrganizationsRouter
);

<<<<<<< ours
// Admin routes
=======
app.use("/api/food-needs", foodNeedsRouter);
>>>>>>> theirs
app.use("/api/admin", adminRouter);

// Handle unknown routes
app.use(notFoundHandler);

// Handle errors
app.use(errorHandler);

export default app;
