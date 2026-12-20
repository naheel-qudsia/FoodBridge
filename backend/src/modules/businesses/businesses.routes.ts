
import { Router } from "express";

import { validate } from "../../middleware/validate";

import { businessesController } from "./businesses.controller";
import { updateBusinessSchema } from "./businesses.validation";

export const businessesRouter = Router();

// GET business profile
businessesRouter.get(
  "/me",
  businessesController.getMe
);

// UPDATE business profile
businessesRouter.patch(
  "/me",
  validate(updateBusinessSchema),
  businessesController.updateMe
);
