import { query } from "../../config/database";
import type { ListingInput, ListingRow } from "./listings.types";

export const listingsRepository = {
  async listAll(): Promise<ListingRow[]> {
    const res = await query<ListingRow>(
      `SELECT fl.id, fl.business_id, b.name AS business_name, fl.food_name,
              fc.name AS category, fl.description, fl.total_quantity, fl.reserved_quantity,
              fl.collected_quantity, mu.symbol AS unit, fl.condition, fl.collection_deadline,
              fl.pickup_address, fl.pickup_instructions, fl.storage_info, fl.allergen_info,
              fl.expiry_date, fl.status, fl.created_at
       FROM food_listings fl
       JOIN businesses b ON b.user_id = fl.business_id
       JOIN food_categories fc ON fc.id = fl.category_id
       JOIN measurement_units mu ON mu.id = fl.unit_id
       ORDER BY fl.collection_deadline ASC`
    );
    return res.rows;
  },

  async findById(id: number): Promise<ListingRow | null> {
    const res = await query<ListingRow>(
      `SELECT fl.id, fl.business_id, b.name AS business_name, fl.food_name,
              fc.name AS category, fl.description, fl.total_quantity, fl.reserved_quantity,
              fl.collected_quantity, mu.symbol AS unit, fl.condition, fl.collection_deadline,
              fl.pickup_address, fl.pickup_instructions, fl.storage_info, fl.allergen_info,
              fl.expiry_date, fl.status, fl.created_at
       FROM food_listings fl
       JOIN businesses b ON b.user_id = fl.business_id
       JOIN food_categories fc ON fc.id = fl.category_id
       JOIN measurement_units mu ON mu.id = fl.unit_id
       WHERE fl.id = $1
       LIMIT 1`,
      [id]
    );
    return res.rows[0] ?? null;
  },

  async create(businessId: number, input: ListingInput): Promise<ListingRow> {
    const res = await query<{ id: number }>(
      `INSERT INTO food_listings (
         business_id, category_id, unit_id, food_name, description, total_quantity,
         condition, collection_deadline, pickup_address, pickup_instructions,
         storage_info, allergen_info, expiry_date, status
       )
       VALUES (
         $1,
         COALESCE((SELECT id FROM food_categories WHERE LOWER(name) = LOWER($2) LIMIT 1), 1),
         COALESCE((SELECT id FROM measurement_units WHERE LOWER(symbol) = LOWER($3) LIMIT 1), 1),
         $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'available'
       )
       RETURNING id`,
      [
        businessId,
        input.category,
        input.unit,
        input.foodName,
        input.description,
        input.totalQuantity,
        input.condition,
        input.collectionDeadline,
        input.pickupAddress,
        input.pickupInstructions,
        input.storageInfo,
        input.allergenInfo,
        input.expiryDate,
      ]
    );
    const created = await this.findById(res.rows[0].id);
    if (!created) throw new Error("Failed to read created listing.");
    return created;
  },

  async update(id: number, businessId: number, input: ListingInput): Promise<ListingRow | null> {
    const res = await query<{ id: number }>(
      `UPDATE food_listings
       SET category_id = COALESCE((SELECT id FROM food_categories WHERE LOWER(name) = LOWER($3) LIMIT 1), category_id),
           unit_id = COALESCE((SELECT id FROM measurement_units WHERE LOWER(symbol) = LOWER($4) LIMIT 1), unit_id),
           food_name = $5,
           description = $6,
           total_quantity = $7,
           condition = $8,
           collection_deadline = $9,
           pickup_address = $10,
           pickup_instructions = $11,
           storage_info = $12,
           allergen_info = $13,
           expiry_date = $14,
           updated_at = NOW()
       WHERE id = $1 AND business_id = $2
       RETURNING id`,
      [
        id,
        businessId,
        input.category,
        input.unit,
        input.foodName,
        input.description,
        input.totalQuantity,
        input.condition,
        input.collectionDeadline,
        input.pickupAddress,
        input.pickupInstructions,
        input.storageInfo,
        input.allergenInfo,
        input.expiryDate,
      ]
    );
    if (!res.rows[0]) return null;
    return this.findById(res.rows[0].id);
  },

  async close(id: number, businessId: number): Promise<boolean> {
    const res = await query(
      `UPDATE food_listings SET status = 'closed', updated_at = NOW()
       WHERE id = $1 AND business_id = $2`,
      [id, businessId]
    );
    return (res.rowCount ?? 0) > 0;
  },
};
