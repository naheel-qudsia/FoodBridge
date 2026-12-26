import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { confirmationsController } from "./confirmations.controller";

export const collectionConfirmationsRouter = Router();

collectionConfirmationsRouter.use(authenticate);

// POST /api/collection-confirmations/requests/:requestId/handover
// Only the owning Business can confirm food handover.
collectionConfirmationsRouter.post(
  "/requests/:requestId/handover",
  authorize("business"),
  confirmationsController.confirmHandover
);