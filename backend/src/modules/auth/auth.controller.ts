import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../../utils/api-error";
import { sendSuccess } from "../../utils/api-response";
import { clearAuthCookie, setAuthCookie } from "../../utils/auth-cookie";
import { authService } from "./auth.service";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      setAuthCookie(res, result.accessToken);
      const message = result.requiresProfileCompletion
        ? "Signed in. Please complete your profile to continue."
        : "Signed in successfully.";
      return sendSuccess(res, result, 200, message);
    } catch (error) {
      next(error);
    }
  },

  async createAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.createAccount(req.body);
      setAuthCookie(res, result.accessToken);
      return sendSuccess(
        res,
        result,
        201,
        "Basic account created. Complete your profile to continue."
      );
    } catch (error) {
      next(error);
    }
  },

  async google(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.google(req.body.idToken);
      setAuthCookie(res, result.accessToken);
      const message = result.requiresProfileCompletion
        ? "Google identity verified. Please complete your profile to continue."
        : "Signed in with Google successfully.";
      return sendSuccess(res, result, 200, message);
    } catch (error) {
      next(error);
    }
  },

  async completeProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, "Authentication required.");
      }
      const result = await authService.completeProfile(req.user.id, req.body);
      setAuthCookie(res, result.accessToken);
      return sendSuccess(
        res,
        result,
        200,
        "Profile completed. Your account is now active."
      );
    } catch (error) {
      next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, "Authentication required.");
      }
      const user = await authService.getCurrentUser(req.user.id);
      return sendSuccess(res, { user }, 200);
    } catch (error) {
      next(error);
    }
  },

  async logout(_req: Request, res: Response) {
    clearAuthCookie(res);
    return sendSuccess(res, { loggedOut: true }, 200, "Signed out.");
  },
};
