import { withTransaction } from "../../config/database";
import { quantityTransactionsService } from "../quantity-transactions/transactions.service";
import { ApiError } from "../../utils/api-error";
import { confirmationsRepository } from "./confirmations.repository";
import type {
  CollectionConfirmationItem,
  CollectionConfirmationRow,
  ConfirmCollectionResult,
  ConfirmationType,
  ReportNotCollectedResult,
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

function mapConfirmations(
  rows: CollectionConfirmationRow[]
): ConfirmCollectionResult["confirmations"] {
  const handover = rows.find(
    (row) => row.confirmation_type === "business_handover"
  );
  const receipt = rows.find(
    (row) => row.confirmation_type === "recipient_receipt"
  );
  return {
    businessHandover: handover ? mapConfirmation(handover) : null,
    recipientReceipt: receipt ? mapConfirmation(receipt) : null,
  };
}

export const confirmationsService = {
  async confirmHandover(
    requestId: number,
    userId: number,
    note?: string
  ): Promise<ConfirmCollectionResult> {
    return this.confirm(requestId, userId, "business_handover", note);
  },

  async confirmReceipt(
    requestId: number,
    userId: number,
    note?: string
  ): Promise<ConfirmCollectionResult> {
    return this.confirm(requestId, userId, "recipient_receipt", note);
  },

  async reportNotCollected(
    requestId: number,
    userId: number
  ): Promise<ReportNotCollectedResult> {
    const validRequestId = parsePositiveId(requestId, "donation request ID");

    return withTransaction(async (client) => {
      const request = await confirmationsRepository.lockRequestContext(
        client,
        validRequestId
      );
      if (!request) {
        throw new ApiError(404, "Donation request not found.");
      }

      if (
        request.business_user_id !== userId &&
        request.organization_user_id !== userId
      ) {
        throw new ApiError(
          403,
          "Only the Business or Receiving Organization associated with this request can report it as not collected."
        );
      }

      await confirmationsRepository.expireListingPastDeadline(
        client,
        request.listing_id
      );

      if (request.request_status !== "approved") {
        throw new ApiError(
          409,
          `Only approved donation requests can be reported as not collected (current status: "${request.request_status}").`
        );
      }

      const schedule = await confirmationsRepository.lockSchedule(
        client,
        validRequestId
      );
      if (!schedule) {
        throw new ApiError(
          409,
          "A pickup schedule must exist before reporting a donation as not collected."
        );
      }
      if (schedule.schedule_status !== "scheduled") {
        throw new ApiError(
          409,
          `The pickup schedule cannot be reported as missed because its status is "${schedule.schedule_status}".`
        );
      }

      const confirmations = await confirmationsRepository.listByRequest(
        client,
        validRequestId
      );
      if (confirmations.length > 0) {
        throw new ApiError(
          409,
          "A donation with a recorded handover or receipt confirmation cannot be reported as not collected."
        );
      }

      const quantityResult =
        await quantityTransactionsService.releaseRequestQuantity(
          {
            requestId: validRequestId,
            receivingOrganizationId: request.receiving_organization_id,
            performedByUserId: userId,
            targetStatus: "not_collected",
            notes: "Approved donation was not collected; reservation released.",
          },
          client
        );

      const scheduleMarkedMissed =
        await confirmationsRepository.markScheduleMissed(
          client,
          schedule.schedule_id
        );
      if (!scheduleMarkedMissed) {
        throw new ApiError(
          409,
          "The pickup schedule could not be marked as missed."
        );
      }

      return {
        requestId: validRequestId,
        requestStatus: "not_collected",
        scheduleStatus: "missed",
        releasedQuantity: quantityResult.quantity,
      };
    });
  },

  async confirm(
    requestId: number,
    userId: number,
    confirmationType: ConfirmationType,
    note?: string
  ): Promise<ConfirmCollectionResult> {
    const validRequestId = parsePositiveId(requestId, "donation request ID");

    return withTransaction(async (client) => {
      const request = await confirmationsRepository.lockRequestContext(
        client,
        validRequestId
      );
      if (!request) {
        throw new ApiError(404, "Donation request not found.");
      }

      const isAuthorized =
        confirmationType === "business_handover"
          ? request.business_user_id === userId
          : request.organization_user_id === userId;
      if (!isAuthorized) {
        throw new ApiError(
          403,
          confirmationType === "business_handover"
            ? "Only the business associated with this request can confirm food handover."
            : "Only the receiving organization associated with this request can confirm receipt."
        );
      }

      const listingExpired =
        await confirmationsRepository.expireListingPastDeadline(
          client,
          request.listing_id
        );

      const schedule = await confirmationsRepository.lockSchedule(
        client,
        validRequestId
      );
      if (!schedule) {
        throw new ApiError(
          409,
          "A pickup schedule must exist before confirming collection."
        );
      }

      const existingConfirmations =
        await confirmationsRepository.listByRequest(client, validRequestId);
      const existing = existingConfirmations.find(
        (row) => row.confirmation_type === confirmationType
      );

      if (request.request_status === "collected") {
        if (!existing || schedule.schedule_status !== "completed") {
          throw new ApiError(
            409,
            "The completed donation is missing a collection confirmation."
          );
        }
        const rows = await confirmationsRepository.listByRequest(
          client,
          validRequestId
        );
        const confirmations = mapConfirmations(rows);
        if (
          confirmations.businessHandover === null ||
          confirmations.recipientReceipt === null
        ) {
          throw new ApiError(
            409,
            "The completed donation is missing a collection confirmation."
          );
        }
        return {
          confirmations,
          alreadyConfirmed: true,
          completed: true,
        };
      }

      if (request.request_status !== "approved") {
        throw new ApiError(
          409,
          `Collection can only be confirmed for an approved donation request (current status: "${request.request_status}").`
        );
      }

      if (schedule.schedule_status !== "scheduled") {
        throw new ApiError(
          409,
          `Collection cannot be confirmed because the pickup schedule is "${schedule.schedule_status}".`
        );
      }

      if (
        (request.collection_deadline_passed || listingExpired) &&
        existingConfirmations.length === 0
      ) {
        throw new ApiError(
          409,
          "The collection deadline has passed. Record the donation as not collected instead."
        );
      }

      const inserted = await confirmationsRepository.insertConfirmation(
        client,
        {
          requestId: validRequestId,
          confirmationType,
          confirmedByUserId: userId,
          note,
        }
      );

      const rows = await confirmationsRepository.listByRequest(
        client,
        validRequestId
      );
      const confirmations = mapConfirmations(rows);
      const bothConfirmed =
        confirmations.businessHandover !== null &&
        confirmations.recipientReceipt !== null;

      if (bothConfirmed) {
        await quantityTransactionsService.collectRequestQuantity(
          {
            requestId: validRequestId,
            businessId: request.business_id,
            performedByUserId: userId,
            notes: "Food collection completed after both confirmations.",
          },
          client
        );

        const scheduleCompleted =
          await confirmationsRepository.completeSchedule(
            client,
            schedule.schedule_id
          );
        if (!scheduleCompleted) {
          throw new ApiError(
            409,
            "The pickup schedule could not be marked as completed."
          );
        }
      }

      return {
        confirmations,
        alreadyConfirmed: !inserted,
        completed: bothConfirmed,
      };
    });
  },
};
