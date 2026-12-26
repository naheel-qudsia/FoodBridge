import { ApiError } from "../../utils/api-error";
import { confirmationsRepository } from "./confirmations.repository";
import type {
  CollectionConfirmationItem,
  CollectionConfirmationRow,
  ConfirmHandoverResult,
} from "./confirmations.types";

function parsePositiveId(raw: number, label: string): number {
  if (!Number.isInteger(raw) || raw <= 0) {
    throw new ApiError(400, `Invalid ${label}.`);
  }
  return raw;
}

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapConfirmation(
  row: CollectionConfirmationRow
): CollectionConfirmationItem {
  return {
    id: row.confirmation_id,
    requestId: row.request_id,
    confirmationType: row.confirmation_type,
    confirmedByUserId: row.confirmed_by_user_id,
    note: row.note ?? "",
    confirmedAt: formatTimestamp(row.confirmed_at),
  };
}

export const confirmationsService = {
  /**
   * Records the Business handover confirmation for an approved donation request
   * that has a pickup schedule. Idempotent against repeated submissions.
   */
  async confirmHandover(
    requestId: number,
    userId: number,
    note?: string
  ): Promise<ConfirmHandoverResult> {
    const validRequestId = parsePositiveId(requestId, "donation request ID");
    const ctx = await confirmationsRepository.findRequestContext(validRequestId);

    if (!ctx) {
      throw new ApiError(404, "Donation request not found.");
    }

    if (ctx.business_user_id !== userId) {
      throw new ApiError(
        403,
        "Only the business that owns this food listing can confirm food handover."
      );
    }

    if (!ctx.schedule_id) {
      throw new ApiError(
        409,
        "A pickup schedule must exist before confirming food handover."
      );
    }

    if (ctx.request_status !== "approved") {
      const existing = await confirmationsRepository.findByRequestAndType(
        validRequestId,
        "business_handover"
      );
      if (existing) {
        return {
          confirmation: mapConfirmation(existing),
          alreadyConfirmed: true,
        };
      }
      throw new ApiError(
        409,
        `Food handover can only be confirmed for an approved donation request (current status: "${ctx.request_status}").`
      );
    }

    const inserted = await confirmationsRepository.insertConfirmation({
      requestId: validRequestId,
      confirmationType: "business_handover",
      confirmedByUserId: userId,
      note,
    });

    if (inserted) {
      return {
        confirmation: mapConfirmation(inserted),
        alreadyConfirmed: false,
      };
    }

    const existing = await confirmationsRepository.findByRequestAndType(
      validRequestId,
      "business_handover"
    );
    if (!existing) {
      throw new Error("Failed to record food handover confirmation.");
    }

    return {
      confirmation: mapConfirmation(existing),
      alreadyConfirmed: true,
    };
  },
};
