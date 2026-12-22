
import type {Request,Response,NextFunction} from "express";

import { ApiError } from "../../utils/api-error";

import { usersService } from "./users.service";

import type { UpdateUserInput } from "./users.types";

// Temporary helper for local testing.
// We will replace this with authentication later.
function getTemporaryUserId(req: Request): number {
  if (process.env.NODE_ENV === "production") {
    throw new ApiError(
      403,
      "Temporary User ID testing is disabled in production."
    );
  }

  const rawUserId = req.header("x-test-user-id");

  const userId = Number(rawUserId);

  if (
    !rawUserId ||
    !Number.isSafeInteger(userId) ||
    userId <= 0
  ) {
    throw new ApiError(
      400,
      "Please provide a valid x-test-user-id header."
    );
  }

  return userId;
}

export const usersController = {

  // GET personal user profile
  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      console.log("users controller")
      const userId = getTemporaryUserId(req);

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
      const userId = getTemporaryUserId(req);

      const input = req.body as UpdateUserInput;

      const updated = await usersService.updateMe(
        userId,
        input
      );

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
