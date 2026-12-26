import { query } from '../../config/database';
import type { ListingMonitoringFilters, MonitoredListingRow, MonitoredListingDetailsRow } from './listing-monitoring.types';

const listingProjection = `
SELECT fl.listing_id, fl.business_id, b.business_name,
             u.account_status AS business_account_status,
             fl.category_id, c.category_name, fl.food_name,
             fl.total_quantity, fl.reserved_quantity, fl.collected_quantity,
             fl.total_quantity - fl.reserved_quantity - fl.collected_quantity AS available_quantity,
             mu.unit_symbol, fl.listing_status, fl.collection_deadline,
             fl.expiry_date::text AS expiry_date, fl.created_at, fl.updated_at, b.city`;
const listingJoins = `
FROM food_listings fl
      JOIN businesses b ON b.business_id = fl.business_id
      JOIN users u ON u.user_id = b.user_id
      JOIN food_categories c ON c.category_id = fl.category_id
      JOIN measurement_units mu ON mu.unit_id = fl.unit_id`;

export const listingMonitoringRepository = {
  async list(filters: ListingMonitoringFilters): Promise<MonitoredListingRow[]> {
    const values: (string | number)[] = [];
    const predicates: string[] = [];
    const bind = (value: string | number) => `$${values.push(value)}`;
    if (filters.status !== undefined) predicates.push(`fl.listing_status = ${bind(filters.status)}`);
    if (filters.businessId !== undefined) predicates.push(`fl.business_id = ${bind(filters.businessId)}`);
    if (filters.categoryId !== undefined) predicates.push(`fl.category_id = ${bind(filters.categoryId)}`);
    if (filters.cursor !== undefined) predicates.push(`fl.listing_id < ${bind(filters.cursor)}`);
    if (filters.search) {
      const p = bind(filters.search);
      predicates.push(`(strpos(lower(fl.food_name), lower(${p}::text)) > 0 OR strpos(lower(b.business_name), lower(${p}::text)) > 0)`);
    }
    const limit = bind(filters.limit + 1);
    // Shared FoodBridge schema (business_id is NOT a user ID).
    const result = await query<MonitoredListingRow>(`
      ${listingProjection}
      ${listingJoins}
      ${predicates.length ? 'WHERE ' + predicates.join(' AND ') : ''}
      ORDER BY fl.listing_id DESC
      LIMIT ${limit}`, values);
    return result.rows;
  },
  async findById(id: number): Promise<MonitoredListingDetailsRow | null> {
    const result = await query<MonitoredListingDetailsRow>(`
      ${listingProjection}, fl.description, fl.food_condition,
      fl.storage_information, fl.allergen_information, fl.pickup_address,
      fl.pickup_instructions, fl.unit_id, mu.unit_name, b.business_type, b.address AS business_address, b.country AS business_country,
      (fl.collection_deadline <= LOCALTIMESTAMP) AS deadline_passed,
      COALESCE(fl.expiry_date < CURRENT_DATE, false) AS expiry_date_passed
      ${listingJoins}
      WHERE fl.listing_id = $1`, [id]);
    return result.rows[0] ?? null;
  },
};
