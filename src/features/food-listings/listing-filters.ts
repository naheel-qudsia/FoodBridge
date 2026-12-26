import type { FoodListing } from './listings.types';
import { filterDonations, type BrowseSort } from './browse.utils';
import { listingPresentation } from './listing-presentation';

export type ListingFilters = { search: string; category: string; status: string; sort: BrowseSort; pickup: string };
export const defaultFilters = (owner: boolean): ListingFilters => ({ search: '', category: 'all', status: owner ? 'all' : 'available', sort: owner ? 'newest' : 'deadline', pickup: '' });
export const statusOptions = [ ['all','All statuses'], ['available','Available now'], ['urgent','Collect within 3 hours'], ['fully_reserved','Fully reserved'], ['expired','Expired'], ['closed','Closed'], ['completed','Completed'], ['unavailable','Unavailable'] ] as const;
export function applyListingFilters(items: FoodListing[], filters: ListingFilters, now: number) {
  const tokens = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const pickup = filters.pickup.trim().toLowerCase();
  return filterDonations(items, '', filters.category, 'all', filters.sort, now).filter(item => {
    const presentation = listingPresentation(item, now);
    const text = [item.foodName, item.businessName, item.pickupAddress, item.category, item.description].join(' ').toLowerCase();
    return tokens.every(token => text.includes(token)) && item.pickupAddress.toLowerCase().includes(pickup) && (filters.status === 'all' || (filters.status === 'urgent' ? presentation.urgent : filters.status === 'available' ? presentation.requestable : presentation.status === filters.status));
  });
}
export function activeFilters(filters: ListingFilters, owner: boolean): (keyof ListingFilters)[] {
  const defaults = defaultFilters(owner);
  return (Object.keys(defaults) as (keyof ListingFilters)[]).filter(key => filters[key].trim() !== defaults[key]);
}
