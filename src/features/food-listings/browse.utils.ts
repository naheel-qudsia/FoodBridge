import type { FoodListing } from './listings.types';
export const remainingQuantity = (item: FoodListing) => Math.max(0, item.totalQuantity - item.reservedQuantity - item.collectedQuantity);
export function canRequest(item: FoodListing, now: number) {
  const deadline = Date.parse(item.collectionDeadline);
  // Date-only expiry is valid through the local calendar day.
  const expiry = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(item.expiryDate) ? `${item.expiryDate}T23:59:59.999` : item.expiryDate);
  return item.status === 'available' && remainingQuantity(item) >= 1 && deadline > now && expiry > now;
}
export type BrowseSort = 'deadline' | 'newest' | 'name';
export function filterDonations(items: FoodListing[], search: string, category: string, availability: string, sort: BrowseSort, now: number) {
  const query = search.trim().toLowerCase();
  return items.filter(item => {
    if (category !== 'all' && item.category !== category) return false;
    if (availability !== 'all' && !canRequest(item, now)) return false;
    if (availability === 'urgent' && Date.parse(item.collectionDeadline) - now > 10800000) return false;
    return [item.foodName, item.businessName, item.pickupAddress, item.category, item.description].some(value => value.toLowerCase().includes(query));
  }).sort((a,b) => {
    const order = sort === 'name' ? a.foodName.localeCompare(b.foodName) : sort === 'newest' ? Date.parse(b.createdAt) - Date.parse(a.createdAt) : Date.parse(a.collectionDeadline) - Date.parse(b.collectionDeadline);
    return order || a.id - b.id;
  });
}
