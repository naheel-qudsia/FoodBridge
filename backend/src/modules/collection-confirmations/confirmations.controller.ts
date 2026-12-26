import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { confirmationsService } from "./confirmations.service";

export const confirmationsController = {
  async confirmHandover(req: Request, res: Response, next: NextFunction) {
    try {
      const note =
        typeof req.body?.note === "string" ? req.body.note : undefined;
      const result = await confirmationsService.confirmHandover(
        Number(req.params.requestId),
        req.user!.id,
        note
      );
      const statusCode = result.alreadyConfirmed ? 200 : 201;
      const message = result.alreadyConfirmed
        ? "Food handover was already confirmed."
        : "Food handover confirmed.";
      return sendSuccess(res, result, statusCode, message);
    } catch (error) {
      return next(error);
    }
  },
};
