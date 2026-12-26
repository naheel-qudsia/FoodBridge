import { ApiError } from '../../utils/api-error';
import type { ListingStatus } from '../food-listings/listings.types';
import type { ListingMonitoringFilters } from './listing-monitoring.types';

const statuses: readonly ListingStatus[] = ['available', 'fully_reserved', 'completed', 'closed', 'expired'];
const keys = new Set(['status', 'businessId', 'categoryId', 'search', 'cursor', 'limit']);

function positiveInteger(value: unknown, key: string, max = 2147483647): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^[1-9]\d{0,9}$/.test(value)) {
    throw new ApiError(400, `${key} must be a positive integer.`);
  }
  const number = Number(value);
  if (number > max) throw new ApiError(400, `${key} must not exceed ${max}.`);
  return number;
}

export function parseListingMonitoringFilters(input: Record<string, unknown>): ListingMonitoringFilters {
  for (const key of Object.keys(input)) {
    if (!keys.has(key)) throw new ApiError(400, `Unsupported query parameter: ${key}.`);
  }
  const { status, search } = input;
  if (status !== undefined && (typeof status !== 'string' || !statuses.includes(status as ListingStatus))) {
    throw new ApiError(400, 'Invalid listing status.');
  }
  if (search !== undefined && (typeof search !== 'string' || search.length > 120 || search.includes('\0'))) {
    throw new ApiError(400, 'Search must be a string of at most 120 characters without null bytes.');
  }
  return {
    status: status as ListingStatus | undefined,
    businessId: positiveInteger(input.businessId, 'businessId'),
    categoryId: positiveInteger(input.categoryId, 'categoryId'),
    cursor: positiveInteger(input.cursor, 'cursor'),
    search: typeof search === 'string' ? search.trim() || undefined : undefined,
    limit: positiveInteger(input.limit, 'limit', 100) ?? 25,
  };
}

export function parseListingId(input: unknown): number {
  const id = positiveInteger(input, 'listingId');
  if (id === undefined) throw new ApiError(400, 'Listing ID is required.');
  return id;
}
