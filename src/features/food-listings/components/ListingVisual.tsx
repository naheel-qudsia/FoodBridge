import { Package, Wheat, Leaf, Milk, Utensils } from 'lucide-react';
import StatusBadge from '../../../components/common/StatusBadge';
import type { FoodListing } from '../listings.types';
import { listingPresentation } from '../listing-presentation';
const visuals = { Bakery: Wheat, Produce: Leaf, Dairy: Milk, 'Prepared meals': Utensils, 'Packaged goods': Package };
export default function ListingVisual({ listing, now }: { listing: FoodListing; now: number }) {
  const Icon = visuals[listing.category] || Package;
  const state = listingPresentation(listing, now);
  return <div className="donation-card-art listing-visual" data-category={listing.category}>
    <Icon size={64} strokeWidth={1.3} aria-hidden="true" />
    <div className="donation-card-badges">{state.urgent && <StatusBadge status="urgent" label="Collect soon"/>}<StatusBadge status={state.status}/></div>
    <span>{listing.category}</span>
  </div>;
}
