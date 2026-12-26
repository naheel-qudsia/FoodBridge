import { Clock, MapPin, ShieldCheck, Package, Store } from 'lucide-react';
import type { FoodListing } from '../listings.types';
import { listingPresentation } from '../listing-presentation';
import ListingVisual from './ListingVisual';
const text = (value: string) => value?.trim() || 'Not provided';
function dateLabel(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString([], {dateStyle:'medium', timeStyle:'short'}) : 'Not provided or invalid';
}
export default function ListingDetails({listing, now}: {listing: FoodListing; now: number}) {
  const state = listingPresentation(listing, now);
  return <div className="listing-details">
    <ListingVisual listing={listing} now={now}/>
    <div className="listing-detail-intro"><p><Store size={17} aria-hidden="true"/> {listing.businessName}</p><p>{text(listing.description)}</p></div>
    {!state.requestable && <p className="listing-detail-notice">{state.reason || 'This donation cannot currently be requested.'}</p>}
    <section className="listing-detail-section" aria-label="Quantity breakdown">
      <h3><Package size={20} aria-hidden="true"/> Quantity breakdown</h3>
      <dl className="listing-ledger">{[{label:'Total',value:listing.totalQuantity},{label:'Unreserved',value:state.remaining},{label:'Reserved',value:listing.reservedQuantity},{label:'Collected',value:listing.collectedQuantity}].map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value} <small>{listing.unit}</small></dd></div>)}</dl>
    </section>
    <section className="listing-detail-section" aria-label="Pickup and timing"><h3><MapPin size={20} aria-hidden="true"/> Pickup and timing</h3><dl className="listing-detail-facts"><div><dt>Pickup address</dt><dd>{text(listing.pickupAddress)}</dd></div><div><dt>Pickup instructions</dt><dd>{text(listing.pickupInstructions)}</dd></div><div><dt><Clock size={15} aria-hidden="true"/> Collection deadline (local time)</dt><dd>{dateLabel(listing.collectionDeadline)}</dd></div><div><dt>Food expiry</dt><dd>{dateLabel(listing.expiryDate)}</dd></div></dl></section>
    <section className="listing-detail-section" aria-label="Food information"><h3><ShieldCheck size={20} aria-hidden="true"/> Food information</h3><dl className="listing-detail-facts"><div><dt>Condition</dt><dd>{text(listing.condition)}</dd></div><div><dt>Storage requirements</dt><dd>{text(listing.storageInfo)}</dd></div><div className="listing-allergens"><dt>Allergen information</dt><dd>{text(listing.allergenInfo)}</dd></div></dl><p className="listing-detail-note">Information is supplied by the donor. Confirm any missing safety or allergen details before collection.</p></section>
  </div>;
}
