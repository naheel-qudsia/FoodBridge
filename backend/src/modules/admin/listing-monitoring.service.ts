import { listingMonitoringRepository } from './listing-monitoring.repository';
import { parseListingMonitoringFilters } from './listing-monitoring.validation';
import type { MonitoredListingRow } from './listing-monitoring.types';

export function mapListing(row: MonitoredListingRow) {
  return {
    id: row.listing_id,
    businessId: row.business_id,
    businessName: row.business_name,
    businessAccountStatus: row.business_account_status,
    categoryId: row.category_id,
    category: row.category_name,
    foodName: row.food_name,
    // DECIMAL quantities remain strings for exact precision at the API boundary.
    totalQuantity: String(row.total_quantity),
    reservedQuantity: String(row.reserved_quantity),
    collectedQuantity: String(row.collected_quantity),
    availableQuantity: String(row.available_quantity),
    unit: row.unit_symbol,
    status: row.listing_status,
    collectionDeadline: row.collection_deadline,
    expiryDate: row.expiry_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    city: row.city,
  };
}

export const listingMonitoringService = {
  async list(input: Record<string, unknown>) {
    const filters = parseListingMonitoringFilters(input);
    const rows = await listingMonitoringRepository.list(filters);
    const hasMore = rows.length > filters.limit;
    const items = rows.slice(0, filters.limit).map(mapListing);
    return {
      items,
      pagination: {
        limit: filters.limit,
        hasMore,
        nextCursor: hasMore ? items[items.length - 1].id : null,
      },
    };
  },
};
