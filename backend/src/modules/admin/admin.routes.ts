import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { adminController } from "./admin.controller";

export const adminRouter = Router();

// All Admin endpoints require authentication and Admin authorization.
adminRouter.use(authenticate, authorize("admin"));

// Get all Business and Receiving Organization accounts.
// Supports role, status, and search query parameters.
adminRouter.get("/accounts", adminController.listAccounts);

// Get one account by its user ID.
adminRouter.get("/accounts/:userId", adminController.getAccount);

// Activate, deactivate, or reactivate an account.
adminRouter.patch(
  "/accounts/:userId/status",
  adminController.updateAccountStatus
);