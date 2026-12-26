import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { adminController } from "./admin.controller";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize("admin"));

// Dashboard
adminRouter.get(
  "/dashboard-summary",
  adminController.getDashboardSummary
);

// Accounts
adminRouter.get("/accounts", adminController.listAccounts);
adminRouter.get("/accounts/:userId", adminController.getAccount);

adminRouter.patch(
  "/accounts/:userId/status",
  adminController.updateAccountStatus
);

// Food listings
adminRouter.get("/listings", adminController.listListings);

adminRouter.delete(
  "/listings/:listingId",
  adminController.removeListing
);

// Read-only messages
adminRouter.get("/messages", adminController.listMessages);