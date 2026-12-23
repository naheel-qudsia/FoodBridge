
import { Router } from "express";

import { validate } from "../../middleware/validate";

import { usersController } from "./users.controller";
import { updateUserSchema } from "./users.validation";

// Create the User Router
export const usersRouter = Router();
// GET personal user profile
usersRouter.get(
  "/me",
  usersController.getMe
);

// UPDATE personal user profile
usersRouter.patch(
  "/me",
  validate(updateUserSchema),
  usersController.updateMe
);
