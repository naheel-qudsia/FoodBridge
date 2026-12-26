
import { query } from "../../config/database";
import type { ListingInput, ListingRow } from "./listings.types";

const LISTING_SELECT = `
  SELECT fl.listing_id,
         fl.business_id,
         b.user_id AS owner_user_id,
         b.business_name,
         fl.food_name,
         fl.category_id,
         fc.category_name,
         fl.description,
         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,
         fl.unit_id,
         mu.unit_symbol,
         fl.food_condition,
         fl.collection_deadline,
         fl.pickup_address,
         fl.pickup_instructions,
         fl.storage_information,
         fl.allergen_information,
         fl.expiry_date,
         fl.listing_status,
         fl.created_at
  FROM food_listings fl
  JOIN businesses b ON b.business_id = fl.business_id
  JOIN food_categories fc ON fc.category_id = fl.category_id
  JOIN measurement_units mu ON mu.unit_id = fl.unit_id
`;

export const listingsRepository = {
  async expireListingsPastDeadline(): Promise<void> {
    await query(
      `UPDATE food_listings
       SET listing_status = 'expired',
           updated_at = NOW()
       WHERE listing_status IN ('available', 'fully_reserved')
         AND collection_deadline <= NOW()
         AND collected_quantity < total_quantity`
    );
  },

  async findBusinessIdByUserId(userId: number): Promise<number | null> {
    const res = await query<{ business_id: number }>(
      `SELECT business_id
       FROM businesses
       WHERE user_id = $1
       LIMIT 1`,
      [userId]
    );

    return res.rows[0]?.business_id ?? null;
  },

  // Return all listings. Kept for general internal use.
  async listAll(): Promise<ListingRow[]> {
    await this.expireListingsPastDeadline();
    const res = await query<ListingRow>(
      `${LISTING_SELECT}
       ORDER BY fl.collection_deadline ASC`
    );

    return res.rows;
  },

  // Return only donations eligible for organization browsing.
  async listAvailable(): Promise<ListingRow[]> {
    await this.expireListingsPastDeadline();
    const res = await query<ListingRow>(
      `${LISTING_SELECT}
       WHERE fl.listing_status = 'available'
         AND fl.collection_deadline > NOW()
         AND (
           fl.expiry_date IS NULL
           OR fl.expiry_date >= CURRENT_DATE
         )
         AND (
           fl.total_quantity
           - fl.reserved_quantity
           - fl.collected_quantity
         ) > 0
       ORDER BY fl.collection_deadline ASC, fl.created_at DESC`
    );

    return res.rows;
  },

  async listByBusinessId(businessId: number): Promise<ListingRow[]> {
    await this.expireListingsPastDeadline();
    const res = await query<ListingRow>(
      `${LISTING_SELECT}
       WHERE fl.business_id = $1
       ORDER BY fl.created_at DESC`,
      [businessId]
    );

    return res.rows;
  },

  async findById(listingId: number): Promise<ListingRow | null> {
    await this.expireListingsPastDeadline();
    const res = await query<ListingRow>(
      `${LISTING_SELECT}
       WHERE fl.listing_id = $1
       LIMIT 1`,
      [listingId]
    );

    return res.rows[0] ?? null;
  },

  async create(
    businessId: number,
    input: ListingInput
  ): Promise<ListingRow> {
    const res = await query<{ listing_id: number }>(
      `INSERT INTO food_listings (
         business_id,
         category_id,
         unit_id,
         food_name,
         description,
         total_quantity,
         food_condition,
         collection_deadline,
         pickup_address,
         pickup_instructions,
         storage_information,
         allergen_information,
         expiry_date,
         listing_status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'available')
       RETURNING listing_id`,
      [
        businessId,
        input.categoryId,
        input.unitId,
        input.foodName,
        input.description || null,
        input.totalQuantity,
        input.condition,
        input.collectionDeadline,
        input.pickupAddress,
        input.pickupInstructions || null,
        input.storageInfo || null,
        input.allergenInfo || null,
        input.expiryDate || null,
      ]
    );

    const created = await this.findById(res.rows[0]!.listing_id);

    if (!created) {
      throw new Error("Failed to read created listing.");
    }

    return created;
  },

  async update(
    listingId: number,
    businessId: number,
    input: ListingInput
  ): Promise<ListingRow | null> {
    const res = await query<{ listing_id: number }>(
      `UPDATE food_listings
       SET category_id = $3,
           unit_id = $4,
           food_name = $5,
           description = $6,
           total_quantity = $7,
           food_condition = $8,
           collection_deadline = $9,
           pickup_address = $10,
           pickup_instructions = $11,
           storage_information = $12,
           allergen_information = $13,
           expiry_date = $14,
           listing_status = CASE
             WHEN listing_status IN ('available', 'fully_reserved')
                  AND ($7::numeric) <= reserved_quantity + collected_quantity
                  AND (reserved_quantity + collected_quantity) > 0
               THEN 'fully_reserved'
             WHEN listing_status = 'fully_reserved'
                  AND ($7::numeric) > reserved_quantity + collected_quantity
               THEN 'available'
             ELSE listing_status
           END,
           updated_at = now()
       WHERE listing_id = $1 AND business_id = $2
       RETURNING listing_id`,
      [
        listingId,
        businessId,
        input.categoryId,
        input.unitId,
        input.foodName,
        input.description || null,
        input.totalQuantity,
        input.condition,
        input.collectionDeadline,
        input.pickupAddress,
        input.pickupInstructions || null,
        input.storageInfo || null,
        input.allergenInfo || null,
        input.expiryDate || null,
      ]
    );

    if (!res.rows[0]) return null;

    return this.findById(res.rows[0].listing_id);
  },

  async close(
    listingId: number,
    businessId: number
  ): Promise<boolean> {
    const res = await query(
      `UPDATE food_listings
       SET listing_status = 'closed',
           updated_at = now()
       WHERE listing_id = $1
         AND business_id = $2`,
      [listingId, businessId]
    );

    return (res.rowCount ?? 0) > 0;
  },
};
