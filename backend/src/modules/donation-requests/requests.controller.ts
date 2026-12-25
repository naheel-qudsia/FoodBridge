import type {
  NextFunction,
  Request,
  Response,
} from "express";

import { sendSuccess } from "../../utils/api-response";

import { donationRequestsService } from "./requests.service";

import type {
  CreateDonationRequestInput,
} from "./requests.types";

export const donationRequestsController = {
  // POST /api/requests
  async create(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const input =
        req.body as CreateDonationRequestInput;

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

  // GET /api/requests/mine
  async listMine(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const requests =
        await donationRequestsService.getMyRequests(
          req.user!.id
        );

      return sendSuccess(
        res,
        requests,
        200,
        "Donation requests retrieved successfully."
      );
    } catch (error) {
      return next(error);
    }
  },

  // GET /api/requests/incoming
  async listIncoming(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const requests =
        await donationRequestsService.getIncomingRequests(
          req.user!.id
        );

      return sendSuccess(
        res,
        requests,
        200,
        "Incoming donation requests retrieved successfully."
      );
    } catch (error) {
      return next(error);
    }
  },

  // PATCH /api/requests/:id/cancel
  async cancel(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const requestId = Number(req.params.id);

      const cancelled =
        await donationRequestsService.cancelDonationRequest(
          req.user!.id,
          requestId
        );

      return sendSuccess(
        res,
        cancelled,
        200,
        "Donation request cancelled successfully."
      );
    } catch (error) {
      return next(error);
    }
  },

  // PATCH /api/requests/:id/approve
  async approve(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const requestId = Number(req.params.id);

      const approved =
        await donationRequestsService.approveDonationRequest(
          req.user!.id,
          requestId
        );

      return sendSuccess(
        res,
        approved,
        200,
        "Donation request approved successfully."
      );
    } catch (error) {
      return next(error);
    }
  },

  // PATCH /api/requests/:id/reject
  async reject(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const requestId = Number(req.params.id);

      const input = req.body as {
        decisionNote?: string;
      };

      const rejected =
        await donationRequestsService.rejectDonationRequest(
          req.user!.id,
          requestId,
          input.decisionNote
        );

      return sendSuccess(
        res,
        rejected,
        200,
        "Donation request rejected successfully."
      );
    } catch (error) {
      return next(error);
    }
  },
};