import {
  AlertTriangle,
  CalendarDays,
  Clock,
  MapPin,
  Package,
  Pencil,
  Tag,
  ThermometerSnowflake,
  XCircle,
} from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { getDeadlineInfo } from "../../../lib/utils";
import type { FoodListing } from "../listings.types";

interface ListingCardProps {
  listing: FoodListing;
  showBusinessName?: boolean;
  onEdit?: (listing: FoodListing) => void;
  onClose?: (listing: FoodListing) => void;
}

export default function ListingCard({
  listing,
  showBusinessName = false,
  onEdit,
  onClose,
}: ListingCardProps) {
  const remainingQuantity = Math.max(
    0,
    listing.totalQuantity - listing.reservedQuantity - listing.collectedQuantity
  );
  const usedQuantity = listing.reservedQuantity + listing.collectedQuantity;
  const reservedPercent =
    listing.totalQuantity > 0
      ? Math.min(100, (listing.reservedQuantity / listing.totalQuantity) * 100)
      : 0;
  const collectedPercent =
    listing.totalQuantity > 0
      ? Math.min(100, (listing.collectedQuantity / listing.totalQuantity) * 100)
      : 0;

  const deadline = getDeadlineInfo(listing.collectionDeadline);
  const canEdit =
    listing.status === "available" || listing.status === "fully_reserved";
  const canClose =
    listing.status === "available" || listing.status === "fully_reserved";

  const hasActions = Boolean((onEdit && canEdit) || (onClose && canClose));

  return (
    <article className="listing-card">
      <div className="listing-card-header">
        <div className="listing-card-heading">
          <div className="listing-card-tags">
            <span className="listing-category-tag">
              <Tag size={12} strokeWidth={2.2} aria-hidden="true" />
              <span>{listing.category}</span>
            </span>
            <StatusBadge status={listing.status} />
          </div>

          <h3 className="listing-card-title">{listing.foodName}</h3>

          {showBusinessName && (
            <span className="listing-card-business">{listing.businessName}</span>
          )}
        </div>
      </div>

      {listing.description && (
        <p className="listing-card-description">{listing.description}</p>
      )}

      <div className="listing-quantity-box">
        <div className="listing-quantity-top">
          <span className="listing-quantity-label">
            <Package size={14} strokeWidth={2} aria-hidden="true" />
            <span>
              <strong>{remainingQuantity}</strong> of {listing.totalQuantity}{" "}
              {listing.unit} available
            </span>
          </span>
          {usedQuantity > 0 && (
            <span className="listing-quantity-breakdown">
              {listing.reservedQuantity} reserved · {listing.collectedQuantity}{" "}
              collected
            </span>
          )}
        </div>

        <div
          className="listing-progress-track"
          role="progressbar"
          aria-valuenow={usedQuantity}
          aria-valuemin={0}
          aria-valuemax={listing.totalQuantity}
          aria-label="Reserved and collected quantity"
        >
          {collectedPercent > 0 && (
            <div
              className="listing-progress-fill listing-progress-fill--collected"
              style={{ width: `${collectedPercent}%` }}
            />
          )}
          {reservedPercent > 0 && (
            <div
              className="listing-progress-fill listing-progress-fill--reserved"
              style={{ width: `${reservedPercent}%` }}
            />
          )}
        </div>
      </div>

      <dl className="listing-meta-list">
        <div className="listing-meta-item">
          <dt className="sr-only">Collection deadline</dt>
          <Clock size={14} strokeWidth={2} aria-hidden="true" />
          <dd
            className={
              deadline.isExpired
                ? "listing-deadline listing-deadline--expired"
                : deadline.isUrgent
                ? "listing-deadline listing-deadline--urgent"
                : "listing-deadline"
            }
          >
            {deadline.label}
          </dd>
        </div>

        <div className="listing-meta-item">
          <dt className="sr-only">Pickup address</dt>
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          <dd>{listing.pickupAddress}</dd>
        </div>

        {listing.expiryDate && (
          <div className="listing-meta-item">
            <dt className="sr-only">Use-by date</dt>
            <CalendarDays size={14} strokeWidth={2} aria-hidden="true" />
            <dd>Use by {listing.expiryDate}</dd>
          </div>
        )}

        {listing.storageInfo && (
          <div className="listing-meta-item">
            <dt className="sr-only">Storage information</dt>
            <ThermometerSnowflake size={14} strokeWidth={2} aria-hidden="true" />
            <dd>{listing.storageInfo}</dd>
          </div>
        )}

        {listing.allergenInfo && (
          <div className="listing-meta-item">
            <dt className="sr-only">Allergen information</dt>
            <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" />
            <dd>{listing.allergenInfo}</dd>
          </div>
        )}
      </dl>

      {listing.condition && (
        <div className="listing-card-condition">
          <span>Condition:</span> {listing.condition}
        </div>
      )}

      {hasActions && (
        <div className="listing-card-actions">
          {onEdit && canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(listing)}
            >
              <Pencil size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Edit</span>
            </Button>
          )}
          {onClose && canClose && (
            <Button
              variant="quiet"
              size="sm"
              className="listing-close-btn"
              onClick={() => onClose(listing)}
            >
              <XCircle size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Close listing</span>
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
