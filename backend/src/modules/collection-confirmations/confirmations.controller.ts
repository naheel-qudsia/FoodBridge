import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../../utils/api-error";
import { sendSuccess } from "../../utils/api-response";
import { confirmationsService } from "./confirmations.service";

export const confirmationsController = {
  async confirmHandover(req: Request, res: Response, next: NextFunction) {
    try {
      const note = readNote(req);
      const result = await confirmationsService.confirmHandover(
        Number(req.params.requestId),
        req.user!.id,
        note
      );
      const statusCode = result.alreadyConfirmed ? 200 : 201;
      const message = result.completed
        ? "Food collection completed."
        : result.alreadyConfirmed
        ? "Food handover was already confirmed."
        : "Food handover confirmed.";
      return sendSuccess(res, result, statusCode, message);
    } catch (error) {
      return next(error);
    }
  },

  async confirmReceipt(req: Request, res: Response, next: NextFunction) {
    try {
      const note = readNote(req);
      const result = await confirmationsService.confirmReceipt(
        Number(req.params.requestId),
        req.user!.id,
        note
      );
      const statusCode = result.alreadyConfirmed ? 200 : 201;
      const message = result.completed
        ? "Food collection completed."
        : result.alreadyConfirmed
          ? "Food receipt was already confirmed."
          : "Food receipt confirmed.";
      return sendSuccess(res, result, statusCode, message);
    } catch (error) {
      return next(error);
    }
  },

  async reportNotCollected(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await confirmationsService.reportNotCollected(
        Number(req.params.requestId),
        req.user!.id
      );
      return sendSuccess(
        res,
        result,
        200,
        "Donation recorded as not collected; reserved quantity was released."
      );
    } catch (error) {
      return next(error);
    }
  },
};

function readNote(req: Request): string | undefined {
  if (req.body?.note === undefined) return undefined;
  if (typeof req.body.note !== "string") {
    throw new ApiError(400, "Confirmation note must be a string.");
  }
  return req.body.note;
}
