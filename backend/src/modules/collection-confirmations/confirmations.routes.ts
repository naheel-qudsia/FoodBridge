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

// Only the receiving organization associated with the request can confirm receipt.
collectionConfirmationsRouter.post(
  "/requests/:requestId/receipt",
  authorize("receiving_organization"),
  confirmationsController.confirmReceipt
);

// Either participant may report an approved donation that was not collected.
collectionConfirmationsRouter.post(
  "/requests/:requestId/not-collected",
  authorize("business", "receiving_organization"),
  confirmationsController.reportNotCollected
);