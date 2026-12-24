import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { requireActiveAccount } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";

import { usersController } from "./users.controller";
import { updateUserSchema } from "./users.validation";

export const usersRouter = Router();

// GET personal user profile
usersRouter.get(
  "/me",
  authenticate,
  requireActiveAccount,
  usersController.getMe
);

// UPDATE personal user profile
usersRouter.patch(
  "/me",
  authenticate,
  requireActiveAccount,
  validate(updateUserSchema),
  usersController.updateMe
);