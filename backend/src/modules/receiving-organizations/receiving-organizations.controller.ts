
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ApiError } from "../../utils/api-error";

import {
  receivingOrganizationsService,
} from "./receiving-organizations.service";

import type {
  UpdateReceivingOrganizationPayload,
} from "./receiving-organizations.repository";

// Get the ID from Developer 1's authenticated session.
function getAuthenticatedUserId(req: Request): number {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }

  return req.user.id;
}

export const receivingOrganizationsController = {

  // GET organization profile
  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const profile =
        await receivingOrganizationsService.getMyOrganization(
          userId
        );

      return res.status(200).json({
        success: true,
        data: profile,
      });

    } catch (error) {
      return next(error);
    }
  },

  // UPDATE organization profile
  async updateMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getAuthenticatedUserId(req);

      const payload =
        req.body as UpdateReceivingOrganizationPayload;

      const updated =
        await receivingOrganizationsService.updateMyOrganization(
          userId,
          payload
        );

      return res.status(200).json({
        success: true,
        message: "Receiving organization profile updated.",
        data: updated,
      });

    } catch (error) {
      return next(error);
    }
  },
};
