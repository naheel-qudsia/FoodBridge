import type { FoodListing } from './listings.types';
import { canRequest, remainingQuantity } from './browse.utils';

export function listingPresentation(listing: FoodListing, now: number) {
  const remaining = remainingQuantity(listing);
  const deadline = Date.parse(listing.collectionDeadline);
  const expiry = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(listing.expiryDate) ? `${listing.expiryDate}T23:59:59.999` : listing.expiryDate);
  const requestable = canRequest(listing, now);
  let status: string = listing.status;
  let reason = '';
  if (listing.status !== 'available') reason = 'This listing is not open for new requests.';
  else if (!Number.isFinite(deadline) || !Number.isFinite(expiry)) { status = 'unavailable'; reason = 'Collection or expiry information is missing or invalid.'; }
  else if (deadline <= now || expiry <= now) { status = 'expired'; reason = 'The collection deadline or food expiry has passed.'; }
  else if (remaining < 1) { status = 'fully_reserved'; reason = 'No unreserved whole units remain.'; }
  return { remaining, requestable, status, reason, urgent: requestable && deadline - now <= 10800000 };
}
