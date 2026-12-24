import type { Request, Response, NextFunction } from "express";

import { ApiError } from "../../utils/api-error";
import { businessesService } from "./businesses.service";
import type { UpdateBusinessPayload } from "./businesses.repository";

// Get the ID from Developer 1's authenticated session.
function getAuthenticatedUserId(req: Request): number {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }

  return req.user.id;
}

export const businessesController = {
  // GET business profile
  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const profile = await businessesService.getMyBusiness(userId);

      return res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      return next(error);
    }
  },

  // UPDATE business profile
  async updateMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const payload = req.body as UpdateBusinessPayload;

      const updated = await businessesService.updateMyBusiness(
        userId,
        payload
      );

      return res.status(200).json({
        success: true,
        message: "Business profile updated.",
        data: updated,
      });
    } catch (error) {
      return next(error);
    }
  },
};