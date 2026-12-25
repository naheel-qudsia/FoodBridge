
import { ApiError } from "../../utils/api-error";

import { receivingOrganizationsRepository } from "../receiving-organizations/receiving-organizations.repository";

import { donationRequestsRepository } from "./requests.repository";

import type {
  CreateDonationRequestInput,
  DonationRequestRow,
} from "./requests.types";

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapDonationRequest(row: DonationRequestRow) {
  return {
    id: row.request_id,
    listingId: row.listing_id,
    requestedQuantity: Number(row.requested_quantity),
    requestMessage: row.request_message,
    status: row.request_status,
    submittedAt: formatTimestamp(row.submitted_at),
    reviewedByUserId: row.reviewed_by_user_id,
    decisionNote: row.decision_note,
    reviewedAt: row.reviewed_at
      ? formatTimestamp(row.reviewed_at)
      : null,
    updatedAt: formatTimestamp(row.updated_at),
  };
}

function getAvailableQuantity(
  total: string | number,
  reserved: string | number,
  collected: string | number
): number {
  const totalCents = Math.round(Number(total) * 100);
  const reservedCents = Math.round(Number(reserved) * 100);
  const collectedCents = Math.round(Number(collected) * 100);

  return Math.max(
    0,
    totalCents - reservedCents - collectedCents
  );
}

function mapDatabaseError(error: unknown): never {
  if (error && typeof error === "object" && "code" in error) {
    const pgError = error as {
      code?: string;
      constraint?: string;
    };

    if (
      pgError.code === "23505" &&
      pgError.constraint === "donation_requests_one_pending_idx"
    ) {
      throw new ApiError(
        409,
        "You already have a pending request for this listing."
      );
    }

    if (pgError.code === "23503") {
      throw new ApiError(
        404,
        "The selected food listing or organization no longer exists."
      );
    }

    if (pgError.code === "23514") {
      throw new ApiError(
        400,
        "The donation request violates a database constraint."
      );
    }
  }

  throw error;
}

export const donationRequestsService = {
  async createDonationRequest(
    userId: number,
    input: CreateDonationRequestInput
  ) {
    // 1. Find the Receiving Organization belonging to the user.
    const organization =
      await receivingOrganizationsRepository.findByUserId(userId);

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving Organization profile not found."
      );
    }

    // 2. Find the selected food listing.
    const listing =
      await donationRequestsRepository.findListingForRequest(
        input.listingId
      );

    if (!listing) {
      throw new ApiError(404, "Food listing not found.");
    }

    // 3. Only available listings can receive new requests.
    if (listing.listing_status !== "available") {
      throw new ApiError(
        409,
        "This food listing is not available for requests."
      );
    }

    // 4. Check the collection deadline.
    const deadline = new Date(listing.collection_deadline);

    if (
      Number.isNaN(deadline.getTime()) ||
      deadline.getTime() <= Date.now()
    ) {
      throw new ApiError(
        400,
        "The collection deadline has passed."
      );
    }

    // 5. Calculate available quantity in cents to avoid
    // floating-point precision problems.
    const availableQuantity = getAvailableQuantity(
      listing.total_quantity,
      listing.reserved_quantity,
      listing.collected_quantity
    );

    const requestedQuantity = Math.round(
      input.requestedQuantity * 100
    );

    // 6. Ensure the requested quantity is available.
    if (requestedQuantity > availableQuantity) {
      throw new ApiError(
        400,
        `Requested quantity exceeds the available quantity of ${
          (availableQuantity / 100).toFixed(2)
        }.`
      );
    }

    // 7. Create the request.
    // The database default sets request_status to pending.
    // No listing quantities are changed here.
    try {
      const created =
        await donationRequestsRepository.create(
          organization.receiving_organization_id,
          input
        );

      return mapDonationRequest(created);
    } catch (error) {
      mapDatabaseError(error);
    }
  },
};

