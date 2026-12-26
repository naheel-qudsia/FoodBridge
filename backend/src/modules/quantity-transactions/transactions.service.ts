
import { withTransaction } from "../../config/database";
import type { PoolClient } from "pg";
import { ApiError } from "../../utils/api-error";

import { quantityTransactionsRepository } from "./transactions.repository";

import type {
  ReserveRequestQuantityInput,
  ReleaseRequestQuantityInput,
  CollectRequestQuantityInput,
  QuantityListingStatus,
  QuantityOperationResult,
} from "./transactions.types";

// Convert a database quantity into integer cents.
// This avoids relying on floating-point arithmetic.
function toCents(value: string | number): number {
  const numericValue = Number(value);

  if (
    !Number.isFinite(numericValue) ||
    numericValue < 0
  ) {
    throw new ApiError(
      409,
      "Invalid quantity value found in the database."
    );
  }

  const cents = Math.round(numericValue * 100);

  if (
    !Number.isSafeInteger(cents) ||
    Math.abs(numericValue * 100 - cents) > 1e-8
  ) {
    throw new ApiError(
      409,
      "The quantity must have at most two decimal places."
    );
  }

  return cents;
}

function fromCents(value: number): number {
  return value / 100;
}

// Determine the listing status after a quantity operation.
function calculateListingStatus(
  currentStatus: QuantityListingStatus,
  totalQuantity: number,
  reservedQuantity: number,
  collectedQuantity: number
): QuantityListingStatus {
  if (collectedQuantity >= totalQuantity) {
    return "completed";
  }

  // Do not reopen a listing that the Business closed
  // or that has already expired.
  if (
    currentStatus === "closed" ||
    currentStatus === "expired"
  ) {
    return currentStatus;
  }

  const availableQuantity =
    totalQuantity - reservedQuantity - collectedQuantity;

  return availableQuantity === 0
    ? "fully_reserved"
    : "available";
}

// Prepare the common result returned by quantity operations.
function mapQuantityResult(
  requestId: number,
  listingId: number,
  quantity: number,
  totalQuantity: number,
  reservedQuantity: number,
  collectedQuantity: number,
  requestStatus: QuantityOperationResult["requestStatus"],
  listingStatus: QuantityListingStatus
): QuantityOperationResult {
  return {
    requestId,
    listingId,
    quantity: fromCents(quantity),
    totalQuantity: fromCents(totalQuantity),
    reservedQuantity: fromCents(reservedQuantity),
    collectedQuantity: fromCents(collectedQuantity),
    availableQuantity: fromCents(
      totalQuantity - reservedQuantity - collectedQuantity
    ),
    requestStatus,
    listingStatus,
  };
}

export const quantityTransactionsService = {
  async expireApprovedRequestsPastDeadlineWithoutSchedule(): Promise<number> {
    const candidates =
      await quantityTransactionsRepository.listApprovedRequestsPastDeadlineWithoutSchedule();
    let expiredCount = 0;

    for (const candidate of candidates) {
      try {
        const expired = await withTransaction(async (client) => {
          const request =
            await quantityTransactionsRepository.lockRequestForOrganization(
              client,
              candidate.request_id,
              candidate.receiving_organization_id
            );
          if (
            !request ||
            request.request_status !== "approved" ||
            !request.collection_deadline_passed
          ) {
            return false;
          }

          const scheduleStatus =
            await quantityTransactionsRepository.getPickupScheduleStatus(
              client,
              candidate.request_id
            );
          const confirmationCount =
            await quantityTransactionsRepository.getCollectionConfirmationCount(
              client,
              candidate.request_id
            );
          if (scheduleStatus !== null || confirmationCount > 0) {
            return false;
          }

          await quantityTransactionsService.releaseRequestQuantity(
            {
              requestId: candidate.request_id,
              receivingOrganizationId:
                candidate.receiving_organization_id,
              performedByUserId: null,
              targetStatus: "not_collected",
              notes:
                "Automatically recorded as not collected because the collection deadline passed before pickup was scheduled.",
            },
            client
          );
          return true;
        });

        if (expired) expiredCount += 1;
      } catch (error) {
        console.error(
          `Could not expire approved donation request ${candidate.request_id}:`,
          error
        );
      }
    }

    return expiredCount;
  },

  // Reserve food quantity and approve the request.
  async reserveRequestQuantity(
    input: ReserveRequestQuantityInput
  ): Promise<QuantityOperationResult> {
    return withTransaction(async (client) => {
      // 1. Lock the request and its listing.
      const request =
        await quantityTransactionsRepository.lockRequestForBusiness(
          client,
          input.requestId,
          input.businessId
        );

      if (!request) {
        throw new ApiError(
          404,
          "Donation request not found."
        );
      }

      // 2. Only pending requests can be approved.
      if (request.request_status !== "pending") {
        throw new ApiError(
          409,
          "Only pending donation requests can be approved."
        );
      }

      // 3. Convert quantities into integer cents.
      const totalQuantity = toCents(request.total_quantity);
      const reservedQuantity = toCents(request.reserved_quantity);
      const collectedQuantity = toCents(request.collected_quantity);
      const requestedQuantity = toCents(
        request.requested_quantity
      );

      const availableQuantity =
        totalQuantity - reservedQuantity - collectedQuantity;

      if (requestedQuantity <= 0) {
        throw new ApiError(
          400,
          "The requested quantity must be greater than zero."
        );
      }

      // 4. Check listing eligibility.
      if (
        request.listing_status !== "available" &&
        request.listing_status !== "fully_reserved"
      ) {
        throw new ApiError(
          409,
          "This food listing cannot accept an approval."
        );
      }

      if (availableQuantity < requestedQuantity) {
        throw new ApiError(
          409,
          `Insufficient available quantity. Currently available: ${
            fromCents(availableQuantity)
          }.`
        );
      }

      // 5. Prevent duplicate reservations.
      const existingReservation =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "reservation"
        );

      if (existingReservation) {
        throw new ApiError(
          409,
          "This donation request already has a reservation."
        );
      }

      // 6. Update the listing quantity.
      const reserved =
        await quantityTransactionsRepository.reserveListingQuantity(
          client,
          request.listing_id,
          fromCents(requestedQuantity)
        );

      if (!reserved) {
        throw new ApiError(
          409,
          "The available quantity changed or this listing is no longer eligible."
        );
      }

      // 7. Record the reservation.
      await quantityTransactionsRepository.createTransaction(
        client,
        {
          listingId: request.listing_id,
          requestId: request.request_id,
          transactionType: "reservation",
          quantity: fromCents(requestedQuantity),
          performedByUserId: input.performedByUserId,
          notes: "Food quantity reserved after Business approval.",
        }
      );

      // 8. Approve the request.
      const approved =
        await quantityTransactionsRepository.approvePendingRequest(
          client,
          request.request_id,
          input.businessId,
          input.performedByUserId
        );

      if (!approved) {
        throw new ApiError(
          409,
          "The donation request could not be approved."
        );
      }

      // 9. Return the resulting quantities.
      const newReservedQuantity =
        reservedQuantity + requestedQuantity;

      return mapQuantityResult(
        request.request_id,
        request.listing_id,
        requestedQuantity,
        totalQuantity,
        newReservedQuantity,
        collectedQuantity,
        "approved",
        calculateListingStatus(
          request.listing_status,
          totalQuantity,
          newReservedQuantity,
          collectedQuantity
        )
      );
    });
  },

  // Release a reservation when an approved request
  // becomes cancelled or not_collected.
  async releaseRequestQuantity(
    input: ReleaseRequestQuantityInput,
    transactionClient?: PoolClient
  ): Promise<QuantityOperationResult> {
    const release = async (client: PoolClient) => {
      // 1. Lock the request and listing using NGO ownership.
      const request =
        await quantityTransactionsRepository.lockRequestForOrganization(
          client,
          input.requestId,
          input.receivingOrganizationId
        );

      if (!request) {
        throw new ApiError(
          404,
          "Donation request not found."
        );
      }

      if (request.request_status !== "approved") {
        throw new ApiError(
          409,
          "Only approved requests can have their reservation released."
        );
      }

      const confirmationCount =
        await quantityTransactionsRepository.getCollectionConfirmationCount(
          client,
          input.requestId
        );
      if (confirmationCount > 0) {
        throw new ApiError(
          409,
          "A reservation cannot be released after a handover or receipt confirmation has been recorded."
        );
      }

      if (input.targetStatus === "not_collected") {
        const scheduleStatus =
          await quantityTransactionsRepository.getPickupScheduleStatus(
            client,
            input.requestId
          );
        if (scheduleStatus !== null && scheduleStatus !== "scheduled") {
          throw new ApiError(
            409,
            "This pickup can no longer be recorded as not collected."
          );
        }
      }

      // 2. Find the original reservation.
      const reservation =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "reservation"
        );

      if (!reservation) {
        throw new ApiError(
          409,
          "No reservation was found for this request."
        );
      }

      // 3. Prevent duplicate or conflicting operations.
      const existingRelease =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "release"
        );

      const existingCollection =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "collection"
        );

      if (existingRelease || existingCollection) {
        throw new ApiError(
          409,
          "This reservation has already been released or collected."
        );
      }

      const quantity = toCents(reservation.quantity);

      const totalQuantity = toCents(request.total_quantity);
      const reservedQuantity = toCents(request.reserved_quantity);
      const collectedQuantity = toCents(request.collected_quantity);

      if (quantity > reservedQuantity) {
        throw new ApiError(
          409,
          "The reserved quantity is inconsistent with the reservation record."
        );
      }

      // 4. Restore the reserved quantity.
      const released =
        await quantityTransactionsRepository.releaseListingQuantity(
          client,
          request.listing_id,
          fromCents(quantity)
        );

      if (!released) {
        throw new ApiError(
          409,
          "The reserved quantity could not be restored."
        );
      }

      // 5. Record the release transaction.
      await quantityTransactionsRepository.createTransaction(
        client,
        {
          listingId: request.listing_id,
          requestId: request.request_id,
          transactionType: "release",
          quantity: fromCents(quantity),
          performedByUserId: input.performedByUserId,
          notes:
            input.notes?.trim() ||
            `Reservation released because the request became ${input.targetStatus}.`,
        }
      );

      // 6. Update the request status.
      const updatedRequest =
        await quantityTransactionsRepository.releaseApprovedRequest(
          client,
          request.request_id,
          input.receivingOrganizationId,
          input.targetStatus
        );

      if (!updatedRequest) {
        throw new ApiError(
          409,
          "The request status could not be updated."
        );
      }

      // 7. Calculate the resulting quantities.
      const newReservedQuantity =
        reservedQuantity - quantity;

      return mapQuantityResult(
        request.request_id,
        request.listing_id,
        quantity,
        totalQuantity,
        newReservedQuantity,
        collectedQuantity,
        input.targetStatus,
        calculateListingStatus(
          request.listing_status,
          totalQuantity,
          newReservedQuantity,
          collectedQuantity
        )
      );
    };

    return transactionClient
      ? release(transactionClient)
      : withTransaction(release);
  },

  // Move reserved food into collected quantity.
  // Call this only after both collection confirmations succeed.
  async collectRequestQuantity(
    input: CollectRequestQuantityInput,
    transactionClient?: PoolClient
  ): Promise<QuantityOperationResult> {
    const collect = async (client: PoolClient) => {
      // 1. Lock the request and listing.
      const request =
        await quantityTransactionsRepository.lockRequestForBusiness(
          client,
          input.requestId,
          input.businessId
        );

      if (!request) {
        throw new ApiError(
          404,
          "Donation request not found."
        );
      }

      if (request.request_status !== "approved") {
        throw new ApiError(
          409,
          "Only approved requests can be collected."
        );
      }

      const confirmationCount =
        await quantityTransactionsRepository.getCollectionConfirmationCount(
          client,
          input.requestId
        );
      if (confirmationCount !== 2) {
        throw new ApiError(
          409,
          "A donation can only be collected after both Business handover and recipient receipt confirmations."
        );
      }

      // 2. Verify that a reservation exists.
      const reservation =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "reservation"
        );

      if (!reservation) {
        throw new ApiError(
          409,
          "No reservation was found for this request."
        );
      }

      // 3. Prevent duplicate collection or release.
      const existingCollection =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "collection"
        );

      const existingRelease =
        await quantityTransactionsRepository.findByRequestAndType(
          client,
          input.requestId,
          "release"
        );

      if (existingCollection || existingRelease) {
        throw new ApiError(
          409,
          "This reservation has already been collected or released."
        );
      }

      const quantity = toCents(reservation.quantity);

      const totalQuantity = toCents(request.total_quantity);
      const reservedQuantity = toCents(request.reserved_quantity);
      const collectedQuantity = toCents(request.collected_quantity);

      // 4. Move the quantity from reserved to collected.
      const collected =
        await quantityTransactionsRepository.collectListingQuantity(
          client,
          request.listing_id,
          fromCents(quantity)
        );

      if (!collected) {
        throw new ApiError(
          409,
          "The reserved quantity could not be collected."
        );
      }

      // 5. Record the collection.
      await quantityTransactionsRepository.createTransaction(
        client,
        {
          listingId: request.listing_id,
          requestId: request.request_id,
          transactionType: "collection",
          quantity: fromCents(quantity),
          performedByUserId: input.performedByUserId,
          notes:
            input.notes?.trim() ||
            "Food collection completed after both confirmations.",
        }
      );

      // 6. Update request status.
      const updatedRequest =
        await quantityTransactionsRepository.markRequestCollected(
          client,
          request.request_id,
          input.businessId
        );

      if (!updatedRequest) {
        throw new ApiError(
          409,
          "The request could not be marked as collected."
        );
      }

      const newReservedQuantity =
        reservedQuantity - quantity;

      const newCollectedQuantity =
        collectedQuantity + quantity;

      return mapQuantityResult(
        request.request_id,
        request.listing_id,
        quantity,
        totalQuantity,
        newReservedQuantity,
        newCollectedQuantity,
        "collected",
        calculateListingStatus(
          request.listing_status,
          totalQuantity,
          newReservedQuantity,
          newCollectedQuantity
        )
      );
    };

    return transactionClient
      ? collect(transactionClient)
      : withTransaction(collect);
  },
};
