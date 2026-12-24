import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";

import { businessesController } from "./businesses.controller";
import { updateBusinessSchema } from "./businesses.validation";

export const businessesRouter = Router();

// GET business profile
businessesRouter.get(
  "/me",
  authenticate,
  authorize("business"),
  businessesController.getMe
);

// UPDATE business profile
businessesRouter.patch(
  "/me",
  authenticate,
  authorize("business"),
  validate(updateBusinessSchema),
  businessesController.updateMe
);