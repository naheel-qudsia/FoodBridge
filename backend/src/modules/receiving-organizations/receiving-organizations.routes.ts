
import { Router } from "express";

import { validate } from "../../middleware/validate";

import {
  receivingOrganizationsController,
} from "./receiving-organizations.controller";

import {
  updateReceivingOrganizationSchema,
} from "./receiving-organizations.validation";

// Create the Receiving Organization Router
export const receivingOrganizationsRouter = Router();

// GET organization profile
receivingOrganizationsRouter.get(
  "/me",
  receivingOrganizationsController.getMe
);

// UPDATE organization profile
receivingOrganizationsRouter.patch(
  "/me",
  validate(updateReceivingOrganizationSchema),
  receivingOrganizationsController.updateMe
);
