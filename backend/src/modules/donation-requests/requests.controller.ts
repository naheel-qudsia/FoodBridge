
import type { NextFunction, Request, Response } from "express";

import { sendSuccess } from "../../utils/api-response";

import { donationRequestsService } from "./requests.service";

import type { CreateDonationRequestInput } from "./requests.types";

export const donationRequestsController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const input = req.body as CreateDonationRequestInput;

      const created =
        await donationRequestsService.createDonationRequest(
          req.user!.id,
          input
        );

      return sendSuccess(
        res,
        created,
        201,
        "Donation request submitted."
      );
    } catch (error) {
      return next(error);
    }
  },
};
