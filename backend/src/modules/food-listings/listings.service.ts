import { ApiError } from "../../utils/api-error";
import { listingsRepository } from "./listings.repository";
import type { ListingInput, ListingRow } from "./listings.types";

function mapRow(r: ListingRow) {
  return {
    id: r.id,
    businessId: r.business_id,
    businessName: r.business_name,
    foodName: r.food_name,
    category: r.category,
    description: r.description,
    totalQuantity: Number(r.total_quantity),
    reservedQuantity: Number(r.reserved_quantity),
    collectedQuantity: Number(r.collected_quantity),
    unit: r.unit,
    condition: r.condition,
    collectionDeadline: r.collection_deadline,
    pickupAddress: r.pickup_address,
    pickupInstructions: r.pickup_instructions,
    storageInfo: r.storage_info,
    allergenInfo: r.allergen_info,
    expiryDate: r.expiry_date,
    status: r.status,
    createdAt: r.created_at,
  };
}

export const listingsService = {
  async listListings() {
    const rows = await listingsRepository.listAll();
    return rows.map(mapRow);
  },

  async createListing(businessId: number, input: ListingInput) {
    const row = await listingsRepository.create(businessId, input);
    return mapRow(row);
  },

  async updateListing(id: number, businessId: number, input: ListingInput) {
    const existing = await listingsRepository.findById(id);
    if (!existing) throw new ApiError(404, "Listing not found.");
    if (existing.business_id !== businessId) {
      throw new ApiError(403, "You can only edit your own listings.");
    }
    const locked = Number(existing.reserved_quantity) + Number(existing.collected_quantity);
    if (input.totalQuantity < locked) {
      throw new ApiError(
        400,
        `Total quantity cannot be less than already reserved/collected quantity (${locked}).`
      );
    }
    const updated = await listingsRepository.update(id, businessId, input);
    if (!updated) throw new ApiError(404, "Listing not found.");
    return mapRow(updated);
  },

  async closeListing(id: number, businessId: number) {
    const closed = await listingsRepository.close(id, businessId);
    if (!closed) {
      throw new ApiError(404, "Listing not found or unauthorized.");
    }
  },
};
