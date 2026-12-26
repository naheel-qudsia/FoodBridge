
import { ApiError } from "../../utils/api-error";

import {
  receivingOrganizationsRepository,
} from "../receiving-organizations/receiving-organizations.repository";

import {
  businessesRepository,
} from "../businesses/businesses.repository";

import {
  quantityTransactionsService,
} from "../quantity-transactions/transactions.service";

import { listingsRepository } from "../food-listings/listings.repository";

import {
  donationRequestsRepository,
} from "./requests.repository";

import type {
  CreateDonationRequestInput,
  DonationRequestRow,
  DonationRequestWithListingRow,
  IncomingDonationRequestRow,
} from "./requests.types";

function formatTimestamp(value: string | Date): string {
  return value instanceof Date
    ? value.toISOString()
    : value;
}

function formatDateOnly(
  value: string | Date | null
): string | null {
  if (!value) return null;

  return value instanceof Date
    ? value.toISOString().slice(0, 10)
    : value.slice(0, 10);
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

function mapMyRequest(row: DonationRequestWithListingRow) {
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

    foodName: row.food_name,
    description: row.description ?? "",
    category: row.category_name,
    businessName: row.business_name,

    totalQuantity: Number(row.total_quantity),
    availableQuantity: Number(row.available_quantity),
    reservedQuantity: Number(row.reserved_quantity),
    collectedQuantity: Number(row.collected_quantity),

    unit: row.unit_symbol,
    condition: row.food_condition ?? "",

    collectionDeadline: formatTimestamp(
      row.collection_deadline
    ),

    pickupAddress: row.pickup_address,
    pickupInstructions: row.pickup_instructions ?? "",
    storageInfo: row.storage_information ?? "",
    allergenInfo: row.allergen_information ?? "",

    expiryDate: formatDateOnly(row.expiry_date),
    listingStatus: row.listing_status,
  };
}

function mapIncomingRequest(row: IncomingDonationRequestRow) {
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

    businessId: row.business_id,
    businessName: row.business_name,

    foodName: row.food_name,
    description: row.description ?? "",
    category: row.category_name,
    unit: row.unit_symbol,

    totalQuantity: Number(row.total_quantity),
    reservedQuantity: Number(row.reserved_quantity),
    collectedQuantity: Number(row.collected_quantity),
    availableQuantity: Number(row.available_quantity),

    condition: row.food_condition ?? "",

    collectionDeadline: formatTimestamp(
      row.collection_deadline
    ),

    pickupAddress: row.pickup_address,
    pickupInstructions: row.pickup_instructions ?? "",

    expiryDate: formatDateOnly(row.expiry_date),
    listingStatus: row.listing_status,

    organization: {
      name: row.organization_name,
      type: row.organization_type,
      contactPhone: row.organization_contact_phone,
      contactEmail: row.organization_contact_email,
      address: row.organization_address,
      city: row.organization_city,
      country: row.organization_country,
    },
  };
}

function mapDatabaseError(error: unknown): never {
  if (
    error &&
    typeof error === "object" &&
    "code" in error
  ) {
    const pgError = error as {
      code?: string;
      constraint?: string;
    };

    if (
      pgError.code === "23505" &&
      pgError.constraint ===
        "donation_requests_one_pending_idx"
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
  // Create a donation request.
  async createDonationRequest(
    userId: number,
    input: CreateDonationRequestInput
  ) {
    const organization =
      await receivingOrganizationsRepository.findByUserId(userId);

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving Organization profile not found."
      );
    }

    const listing =
      await donationRequestsRepository.findListingForRequest(
        input.listingId
      );

    if (!listing) {
      throw new ApiError(404, "Food listing not found.");
    }

    if (listing.listing_status !== "available") {
      throw new ApiError(
        409,
        "This food listing is not available for requests."
      );
    }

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

    if (listing.is_expired) {
      throw new ApiError(
        409,
        "This food has expired and cannot be requested."
      );
    }

    const availableQuantity = getAvailableQuantity(
      listing.total_quantity,
      listing.reserved_quantity,
      listing.collected_quantity
    );

    const requestedQuantity = Math.round(
      input.requestedQuantity * 100
    );

    if (availableQuantity <= 0) {
      throw new ApiError(
        409,
        "This food listing has no available quantity."
      );
    }

    if (requestedQuantity > availableQuantity) {
      throw new ApiError(
        400,
        `Requested quantity exceeds the available quantity of ${
          (availableQuantity / 100).toFixed(2)
        }.`
      );
    }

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

  // Retrieve the organization's own donation requests.
  async getMyRequests(userId: number) {
    const organization =
      await receivingOrganizationsRepository.findByUserId(userId);

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving Organization profile not found."
      );
    }

    await listingsRepository.expireListingsPastDeadline();

    const rows =
      await donationRequestsRepository.listByReceivingOrganizationId(
        organization.receiving_organization_id
      );

    return rows.map(mapMyRequest);
  },

  // Cancel a pending or approved request belonging to the organization.
  async cancelDonationRequest(
    userId: number,
    requestId: number
  ) {
    if (!Number.isInteger(requestId) || requestId <= 0) {
      throw new ApiError(400, "Invalid donation request ID.");
    }

    const organization =
      await receivingOrganizationsRepository.findByUserId(userId);

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving Organization profile not found."
      );
    }

    const organizationId =
      organization.receiving_organization_id;

    // Find the request and verify organization ownership.
    const existing =
      await donationRequestsRepository.findByIdForOrganization(
        requestId,
        organizationId
      );

    if (!existing) {
      throw new ApiError(404, "Donation request not found.");
    }

    // A pending request can be cancelled without changing quantities.
    if (existing.request_status === "pending") {
      const cancelled =
        await donationRequestsRepository.cancelPending(
          requestId,
          organizationId
        );

      if (!cancelled) {
        throw new ApiError(
          409,
          "This donation request is no longer pending and cannot be cancelled."
        );
      }
    }

    // An approved request must release its reserved quantity.
    else if (existing.request_status === "approved") {
      await quantityTransactionsService.releaseRequestQuantity({
        requestId,
        receivingOrganizationId: organizationId,
        performedByUserId: userId,
        targetStatus: "cancelled",
        notes: "Reservation released because the receiving organization cancelled the request.",
      });
    }

    // Collected, rejected, cancelled and other statuses cannot be cancelled.
    else {
      throw new ApiError(
        409,
        "Only pending or approved donation requests can be cancelled."
      );
    }

    // Retrieve the updated request with its listing information.
    const updatedRows =
      await donationRequestsRepository.listByReceivingOrganizationId(
        organizationId
      );

    const updatedRequest = updatedRows.find(
      (row) => row.request_id === requestId
    );

    if (!updatedRequest) {
      throw new ApiError(
        500,
        "The request was cancelled, but its updated details could not be retrieved."
      );
    }

    return mapMyRequest(updatedRequest);
  },

  // Retrieve incoming requests for the authenticated Business.
  async getIncomingRequests(userId: number) {
    const business =
      await businessesRepository.findByUserId(userId);

    if (!business) {
      throw new ApiError(
        404,
        "Business profile not found."
      );
    }

    await listingsRepository.expireListingsPastDeadline();

    const rows =
      await donationRequestsRepository.listIncomingByBusinessId(
        business.business_id
      );

    return rows.map(mapIncomingRequest);
  },

  // Approve a pending request and reserve its quantity atomically.
  async approveDonationRequest(
    userId: number,
    requestId: number
  ) {
    if (!Number.isInteger(requestId) || requestId <= 0) {
      throw new ApiError(400, "Invalid donation request ID.");
    }

    const business =
      await businessesRepository.findByUserId(userId);

    if (!business) {
      throw new ApiError(
        404,
        "Business profile not found."
      );
    }

    return quantityTransactionsService.reserveRequestQuantity({
      requestId,
      businessId: business.business_id,
      performedByUserId: userId,
    });
  },

  // Reject a pending request belonging to the authenticated Business.
  async rejectDonationRequest(
    userId: number,
    requestId: number,
    decisionNote?: string
  ) {
    if (!Number.isInteger(requestId) || requestId <= 0) {
      throw new ApiError(400, "Invalid donation request ID.");
    }

    const business =
      await businessesRepository.findByUserId(userId);

    if (!business) {
      throw new ApiError(
        404,
        "Business profile not found."
      );
    }

    const existing =
      await donationRequestsRepository.findByIdForBusiness(
        requestId,
        business.business_id
      );

    if (!existing) {
      throw new ApiError(404, "Donation request not found.");
    }

    if (existing.request_status !== "pending") {
      throw new ApiError(
        409,
        "Only pending donation requests can be rejected."
      );
    }

    const normalizedNote =
      decisionNote?.trim() || null;

    const rejected =
      await donationRequestsRepository.rejectPending(
        requestId,
        business.business_id,
        userId,
        normalizedNote
      );

    if (!rejected) {
      throw new ApiError(
        409,
        "This donation request is no longer pending and cannot be rejected."
      );
    }

    return mapDonationRequest(rejected);
  },
};
