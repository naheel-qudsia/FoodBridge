import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { requireActiveAccount } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { authController } from "./auth.controller";
import {
  completeProfileSchema,
  createAccountSchema,
  googleTokenSchema,
  loginSchema,
} from "./auth.validation";

export const authRouter = Router();

authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.post(
  "/register/account",
  validate(createAccountSchema),
  authController.createAccount
);
authRouter.post("/google", validate(googleTokenSchema), authController.google);
authRouter.patch(
  "/register/profile",
  authenticate,
  requireActiveAccount,
  validate(completeProfileSchema),
  authController.completeProfile
);
authRouter.get("/me", authenticate, requireActiveAccount, authController.me);
authRouter.post("/logout", authController.logout);
