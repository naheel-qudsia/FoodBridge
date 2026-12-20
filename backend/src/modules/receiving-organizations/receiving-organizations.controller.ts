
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

export const receivingOrganizationsController = {

  // GET organization profile
  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = getTemporaryUserId(req);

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
      const userId = getTemporaryUserId(req);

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
