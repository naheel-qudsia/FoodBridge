import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";

import {
  receivingOrganizationsController,
} from "./receiving-organizations.controller";

import {
  updateReceivingOrganizationSchema,
} from "./receiving-organizations.validation";

export const receivingOrganizationsRouter = Router();

// GET organization profile
receivingOrganizationsRouter.get(
  "/me",
  authenticate,
  authorize("receiving_organization"),
  receivingOrganizationsController.getMe
);

// UPDATE organization profile
receivingOrganizationsRouter.patch(
  "/me",
  authenticate,
  authorize("receiving_organization"),
  validate(updateReceivingOrganizationSchema),
  receivingOrganizationsController.updateMe
);
