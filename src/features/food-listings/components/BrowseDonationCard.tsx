import { ArrowRight, Clock, MapPin, Store } from 'lucide-react';
import Button from '../../../components/common/Button';
import ListingVisual from './ListingVisual';
import { formatDateTime } from '../../../lib/utils';
import { listingPresentation } from '../listing-presentation';
import type { FoodListing } from '../listings.types';
export default function BrowseDonationCard({ listing, now, onSelect }: {listing: FoodListing; now: number; onSelect: (id: number) => void}) {
  const state = listingPresentation(listing, now);
  const available = state.requestable;
  return <article className="donation-card">
    <ListingVisual listing={listing} now={now}/>
    <div className="donation-card-content">
      <h3>{listing.foodName}</h3>
      <p className="donation-meta"><Store size={16} aria-hidden="true"/> {listing.businessName}</p>
      <p className="donation-description listing-card-summary">{listing.description}</p>
      <div className="donation-quantity"><strong>{available ? state.remaining : 0}</strong> {listing.unit} available</div>
      <p className="donation-meta"><MapPin size={16} aria-hidden="true"/> {listing.pickupAddress}</p>
      <p className="donation-meta"><Clock size={16} aria-hidden="true"/> Collect by {formatDateTime(listing.collectionDeadline)}</p>
      <Button fullWidth variant={available ? 'basil' : 'outline'} onClick={() => onSelect(listing.id)} aria-label={`View details for ${listing.foodName} from ${listing.businessName}`}>{available ? 'View & request' : 'View details'} <ArrowRight size={17} aria-hidden="true"/></Button>
    </div>
  </article>;
}
