import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";

import { collectionConfirmationsController } from "./confirmations.controller";

export const collectionConfirmationsRouter = Router();

// Business confirms that the food was handed over.
collectionConfirmationsRouter.post(
  "/:requestId/business-handover",
  authenticate,
  authorize("business"),
  collectionConfirmationsController.confirmBusinessHandover
);

// Receiving Organization confirms that the food was received.
collectionConfirmationsRouter.post(
  "/:requestId/recipient-receipt",
  authenticate,
  authorize("receiving_organization"),
  collectionConfirmationsController.confirmRecipientReceipt
);