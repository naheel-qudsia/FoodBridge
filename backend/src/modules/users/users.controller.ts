import type { Request, Response, NextFunction } from "express";

import { ApiError } from "../../utils/api-error";

import { usersService } from "./users.service";
import type { UpdateUserInput } from "./users.types";

// Get the ID from Developer 1's authenticated session.
function getAuthenticatedUserId(req: Request): number {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }

  return req.user.id;
}

export const usersController = {
  // GET personal user profile
  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const profile = await usersService.getMe(userId);

      return res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      return next(error);
    }
  },

  // UPDATE personal user profile
  async updateMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const input = req.body as UpdateUserInput;

      const updated = await usersService.updateMe(userId, input);

      return res.status(200).json({
        success: true,
        message: "Profile updated.",
        data: updated,
      });
    } catch (error) {
      return next(error);
    }
  },
};