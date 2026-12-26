import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";

import { donationRequestsController } from "./requests.controller";

import {
  createDonationRequestSchema,
  rejectDonationRequestSchema,
} from "./requests.validation";

export const donationRequestsRouter = Router();

// GET /api/requests/mine
// Retrieve the authenticated organization's own requests.
donationRequestsRouter.get(
  "/mine",
  authenticate,
  authorize("receiving_organization"),
  donationRequestsController.listMine
);

// GET /api/requests/incoming
// Retrieve incoming requests for the authenticated Business.
donationRequestsRouter.get(
  "/incoming",
  authenticate,
  authorize("business"),
  donationRequestsController.listIncoming
);

// POST /api/requests
// Submit a new donation request.
donationRequestsRouter.post(
  "/",
  authenticate,
  authorize("receiving_organization"),
  validate(createDonationRequestSchema),
  donationRequestsController.create
);

// PATCH /api/requests/:id/cancel
// Cancel an organization's own pending request.
donationRequestsRouter.patch(
  "/:id/cancel",
  authenticate,
  authorize("receiving_organization"),
  donationRequestsController.cancel
);

// PATCH /api/requests/:id/approve
// Approve a pending request and reserve its quantity.
donationRequestsRouter.patch(
  "/:id/approve",
  authenticate,
  authorize("business"),
  donationRequestsController.approve
);

// PATCH /api/requests/:id/reject
// Reject a pending request belonging to this Business.
donationRequestsRouter.patch(
  "/:id/reject",
  authenticate,
  authorize("business"),
  validate(rejectDonationRequestSchema),
  donationRequestsController.reject
);