
import { ApiError } from "../../utils/api-error";
import { listingsRepository } from "./listings.repository";
import type { ListingInput, ListingRow } from "./listings.types";

function formatDateOnly(value: string | Date | null): string {
  if (!value) return "";

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  return value.toISOString().slice(0, 10);
}

function formatIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapRow(r: ListingRow) {
  const totalQuantity = Number(r.total_quantity);
  const reservedQuantity = Number(r.reserved_quantity);
  const collectedQuantity = Number(r.collected_quantity);

  const availableQuantity = Math.max(
    0,
    Number(
      (
        totalQuantity -
        reservedQuantity -
        collectedQuantity
      ).toFixed(2)
    )
  );

  return {
    id: r.listing_id,
    businessId: r.business_id,
    businessName: r.business_name,
    foodName: r.food_name,
    category: r.category_name,
    description: r.description ?? "",
    totalQuantity,
    availableQuantity,
    reservedQuantity,
    collectedQuantity,
    unit: r.unit_symbol,
    condition: r.food_condition ?? "",
    collectionDeadline: formatIso(r.collection_deadline),
    pickupAddress: r.pickup_address,
    pickupInstructions: r.pickup_instructions ?? "",
    storageInfo: r.storage_information ?? "",
    allergenInfo: r.allergen_information ?? "",
    expiryDate: formatDateOnly(r.expiry_date),
    status: r.listing_status,
    createdAt: formatIso(r.created_at),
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

    if (pgError.code === "23503") {
      throw new ApiError(
        400,
        "Invalid category or measurement unit selected."
      );
    }

    if (pgError.code === "23514") {
      if (pgError.constraint === "food_listings_deadline_check") {
        throw new ApiError(
          400,
          "Collection deadline must be in the future."
        );
      }

      if (pgError.constraint === "food_listings_expiry_check") {
        throw new ApiError(
          400,
          "Expiry date cannot be earlier than the creation date."
        );
      }

      if (pgError.constraint === "food_listings_quantity_check") {
        throw new ApiError(
          400,
          "Total quantity cannot be less than already reserved/collected quantity."
        );
      }

      throw new ApiError(
        400,
        "Listing data violated a database constraint."
      );
    }
  }

  throw error;
}

function assertValidListingId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Invalid listing ID.");
  }
}

export const listingsService = {
  // Retrieve only donations eligible for browsing.
  async listListings() {
    const rows = await listingsRepository.listAvailable();

    return rows.map(mapRow);
  },

  async listMyListings(userId: number) {
    const businessId =
      await listingsRepository.findBusinessIdByUserId(userId);

    if (!businessId) {
      throw new ApiError(
        404,
        "Business profile not found for this account."
      );
    }

    const rows =
      await listingsRepository.listByBusinessId(businessId);

    return rows.map(mapRow);
  },

  async createListing(userId: number, input: ListingInput) {
    const businessId =
      await listingsRepository.findBusinessIdByUserId(userId);

    if (!businessId) {
      throw new ApiError(
        404,
        "Business profile not found for this account."
      );
    }

    if (Date.parse(input.collectionDeadline) <= Date.now()) {
      throw new ApiError(
        400,
        "Collection deadline must be in the future."
      );
    }

    try {
      const row = await listingsRepository.create(
        businessId,
        input
      );

      return mapRow(row);
    } catch (error) {
      mapDatabaseError(error);
    }
  },

  async updateListing(
    id: number,
    userId: number,
    input: ListingInput
  ) {
    assertValidListingId(id);

    const existing = await listingsRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Listing not found.");
    }

    if (existing.owner_user_id !== userId) {
      throw new ApiError(
        403,
        "You can only edit your own listings."
      );
    }

    const locked =
      Number(existing.reserved_quantity) +
      Number(existing.collected_quantity);

    if (input.totalQuantity < locked) {
      throw new ApiError(
        400,
        `Total quantity cannot be less than already reserved/collected quantity (${locked}).`
      );
    }

    try {
      const updated = await listingsRepository.update(
        id,
        existing.business_id,
        input
      );

      if (!updated) {
        throw new ApiError(404, "Listing not found.");
      }

      return mapRow(updated);
    } catch (error) {
      mapDatabaseError(error);
    }
  },

  async closeListing(id: number, userId: number) {
    assertValidListingId(id);

    const existing = await listingsRepository.findById(id);

    if (!existing) {
      throw new ApiError(404, "Listing not found.");
    }

    if (existing.owner_user_id !== userId) {
      throw new ApiError(
        403,
        "You can only close your own listings."
      );
    }

    await listingsRepository.close(id, existing.business_id);
  },
};
