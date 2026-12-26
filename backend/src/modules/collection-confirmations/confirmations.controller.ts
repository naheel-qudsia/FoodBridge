
import type {
  NextFunction,
  Request,
  Response,
} from "express";

import { sendSuccess } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";

import { collectionConfirmationsService } from "./confirmations.service";

// Validate the donation request ID.
function getRequestId(
  value: string | string[] | undefined
): number {
  if (typeof value !== "string") {
    throw new ApiError(400, "Invalid donation request ID.");
  }

  const requestId = Number(value);

  if (!Number.isInteger(requestId) || requestId <= 0) {
    throw new ApiError(400, "Invalid donation request ID.");
  }

  return requestId;
}

// Validate the optional confirmation note.
function getNote(body: unknown): string | null {
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new ApiError(400, "Request body must be an object.");
  }

  const note = (body as { note?: unknown }).note;

  if (note === undefined || note === null) {
    return null;
  }

  if (typeof note !== "string") {
    throw new ApiError(
      400,
      "Confirmation note must be a string."
    );
  }

  const trimmedNote = note.trim();

  if (trimmedNote.length > 500) {
    throw new ApiError(
      400,
      "Confirmation note cannot exceed 500 characters."
    );
  }

  return trimmedNote || null;
}

export const collectionConfirmationsController = {
  // POST /api/collection-confirmations/:requestId/business-handover
  async confirmBusinessHandover(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result =
        await collectionConfirmationsService.confirmBusinessHandover({
          userId: req.user!.id,
          requestId: getRequestId(req.params.requestId),
          note: getNote(req.body),
        });

      return sendSuccess(
        res,
        result,
        200,
        result.collectionCompleted
          ? "Collection completed successfully."
          : "Business handover confirmed. Waiting for the Receiving Organization."
      );
    } catch (error) {
      return next(error);
    }
  },

  // POST /api/collection-confirmations/:requestId/recipient-receipt
  async confirmRecipientReceipt(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result =
        await collectionConfirmationsService.confirmRecipientReceipt({
          userId: req.user!.id,
          requestId: getRequestId(req.params.requestId),
          note: getNote(req.body),
        });

      return sendSuccess(
        res,
        result,
        200,
        result.collectionCompleted
          ? "Collection completed successfully."
          : "Receipt confirmed. Waiting for the Business."
      );
    } catch (error) {
      return next(error);
    }
  },
};
