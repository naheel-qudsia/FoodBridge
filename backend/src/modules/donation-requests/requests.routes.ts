
import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";

import { donationRequestsController } from "./requests.controller";
import { createDonationRequestSchema } from "./requests.validation";

export const donationRequestsRouter = Router();

// Submit a donation request
donationRequestsRouter.post(
  "/",
  authenticate,
  authorize("receiving_organization"),
  validate(createDonationRequestSchema),
  donationRequestsController.create
);
