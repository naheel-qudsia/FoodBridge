import { Clock, MapPin, ArrowRight } from "lucide-react";
import Button from "../../../components/common/Button";
import { formatDateTime } from "../../../lib/utils";
import type { FoodListing } from "../listings.types";
import { listingPresentation } from "../listing-presentation";
import ListingVisual from "./ListingVisual";
interface ListingCardProps {
  listing: FoodListing;
  mode: "browse" | "owner";
  now?: number;
  onSelect?: (listing: FoodListing) => void;
  onEdit?: (listing: FoodListing) => void;
  onCloseListing?: (listing: FoodListing) => void;
}
export default function ListingCard({listing, mode, now = Date.now(), onSelect, onEdit, onCloseListing}: ListingCardProps) {
  const state = listingPresentation(listing, now);
  return <article className="donation-card owner-listing-card">
    <ListingVisual listing={listing} now={now}/>
    <div className="donation-card-content">
      <h3>{listing.foodName}</h3><p className="donation-meta">{listing.businessName} · {listing.condition}</p>
      <p className="donation-description listing-card-summary">{listing.description}</p>
      <dl className="listing-owner-ledger">{[{label:'Unreserved',value:state.remaining},{label:'Reserved',value:listing.reservedQuantity},{label:'Collected',value:listing.collectedQuantity}].map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      <p className="donation-meta">Unit: {listing.unit}</p>
      <p className="donation-meta"><Clock size={16} aria-hidden="true"/> Collect by {formatDateTime(listing.collectionDeadline)}</p>
      <p className="donation-meta"><MapPin size={16} aria-hidden="true"/> {listing.pickupAddress}</p>
      <div className="listing-owner-actions">
        {onSelect && <Button fullWidth variant="basil" onClick={()=>onSelect(listing)} aria-label={`View details for ${listing.foodName}`}>{mode === 'browse' && state.requestable ? 'View & request' : 'View details'} <ArrowRight size={16} aria-hidden="true"/></Button>}
        {mode === 'owner' && <div className="listing-owner-secondary">{onEdit && <Button variant="outline" onClick={()=>onEdit(listing)}>Edit listing</Button>}{onCloseListing && (listing.status === 'available' || listing.status === 'fully_reserved') && <Button variant="danger" onClick={()=>onCloseListing(listing)}>Close listing</Button>}</div>}
      </div>
    </div>
  </article>;
}
