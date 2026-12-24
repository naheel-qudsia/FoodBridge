import { Package } from "lucide-react";
import {
  formatQuantity,
  getListingQuantities,
} from "../listing-quantities";
import type { FoodListing } from "../listings.types";

interface ListingQuantityBreakdownProps {
  listing: Pick<
    FoodListing,
    | "totalQuantity"
    | "availableQuantity"
    | "reservedQuantity"
    | "collectedQuantity"
    | "unit"
  >;
  variant?: "card" | "compact";
}

export default function ListingQuantityBreakdown({
  listing,
  variant = "card",
}: ListingQuantityBreakdownProps) {
  const qty = getListingQuantities(listing);
  const showCollected = qty.collected > 0;
  const allocated = qty.reserved + qty.collected;

  const ariaSummary = `${formatQuantity(qty.available)} available, ${formatQuantity(
    qty.reserved
  )} reserved${
    showCollected ? `, ${formatQuantity(qty.collected)} collected` : ""
  } out of ${formatQuantity(qty.total)} ${qty.unit}`;

  return (
    <div
      className={`qty-panel ${variant === "compact" ? "qty-panel--compact" : ""}`}
      aria-label="Listing quantities"
    >
      <div className="qty-panel-header">
        <span className="qty-panel-title">
          <Package size={14} strokeWidth={2} aria-hidden="true" />
          <span>Quantities ({qty.unit})</span>
        </span>
        <span className="qty-panel-ratio">
          {formatQuantity(qty.available)} / {formatQuantity(qty.total)} left
        </span>
      </div>

      <div
        className={`qty-grid ${showCollected ? "qty-grid--4" : "qty-grid--3"}`}
      >
        <div className="qty-cell">
          <span className="qty-cell-label">
            <span className="qty-dot qty-dot--available" aria-hidden="true" />
            Available
          </span>
          <strong className="qty-cell-value qty-cell-value--available">
            {formatQuantity(qty.available)}
          </strong>
        </div>

        <div className="qty-cell">
          <span className="qty-cell-label">
            <span className="qty-dot qty-dot--reserved" aria-hidden="true" />
            Reserved
          </span>
          <strong className="qty-cell-value qty-cell-value--reserved">
            {formatQuantity(qty.reserved)}
          </strong>
        </div>

        {showCollected && (
          <div className="qty-cell">
            <span className="qty-cell-label">
              <span className="qty-dot qty-dot--collected" aria-hidden="true" />
              Collected
            </span>
            <strong className="qty-cell-value qty-cell-value--collected">
              {formatQuantity(qty.collected)}
            </strong>
          </div>
        )}

        <div className="qty-cell">
          <span className="qty-cell-label">
            <span className="qty-dot qty-dot--total" aria-hidden="true" />
            Total
          </span>
          <strong className="qty-cell-value">
            {formatQuantity(qty.total)}
          </strong>
        </div>
      </div>

      <div
        className="listing-progress-track"
        role="progressbar"
        aria-valuenow={allocated}
        aria-valuemin={0}
        aria-valuemax={qty.total}
        aria-label={ariaSummary}
        title={ariaSummary}
      >
        {qty.collectedPercent > 0 && (
          <div
            className="listing-progress-fill listing-progress-fill--collected"
            style={{ width: `${qty.collectedPercent}%` }}
          />
        )}
        {qty.reservedPercent > 0 && (
          <div
            className="listing-progress-fill listing-progress-fill--reserved"
            style={{ width: `${qty.reservedPercent}%` }}
          />
        )}
        {qty.availablePercent > 0 && (
          <div
            className="listing-progress-fill listing-progress-fill--available"
            style={{ width: `${qty.availablePercent}%` }}
          />
        )}
      </div>
    </div>
  );
}
