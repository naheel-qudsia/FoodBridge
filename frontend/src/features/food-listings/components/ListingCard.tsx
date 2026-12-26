
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Tag,
  ThermometerSnowflake,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { getDeadlineInfo } from "../../../lib/utils";

import type { FoodListing } from "../listings.types";

import ListingQuantityBreakdown from "./ListingQuantityBreakdown";

interface ListingCardProps {
  listing: FoodListing;
  showBusinessName?: boolean;
  onEdit?: (listing: FoodListing) => void;
  onClose?: (listing: FoodListing) => void;
  onRequest?: (listing: FoodListing) => void;
  requestSubmitted?: boolean;
}

export default function ListingCard({
  listing,
  showBusinessName = false,
  onEdit,
  onClose,
  onRequest,
  requestSubmitted = false,
}: ListingCardProps) {
  const [deadlineTick, setDeadlineTick] = useState(0);
  const deadline = getDeadlineInfo(listing.collectionDeadline);
  const deadlineExpired =
    deadline.isExpired &&
    (listing.status === "available" || listing.status === "fully_reserved");
  const displayedStatus = deadlineExpired ? "expired" : listing.status;

  const canEdit =
    displayedStatus === "available" ||
    displayedStatus === "fully_reserved";

  const canClose =
    displayedStatus === "available" ||
    displayedStatus === "fully_reserved";
  const canRequest = displayedStatus === "available" && Boolean(onRequest);

  const hasActions = Boolean(
    (onEdit && canEdit) ||
    (onClose && canClose) ||
    canRequest
  );

  useEffect(() => {
    const deadlineAt = Date.parse(listing.collectionDeadline);
    if (!Number.isFinite(deadlineAt) || deadlineAt <= Date.now()) return;

    const maximumTimeout = 2_147_483_647;
    const timeout = window.setTimeout(
      () => setDeadlineTick(Date.now()),
      Math.min(deadlineAt - Date.now() + 1, maximumTimeout)
    );

    return () => window.clearTimeout(timeout);
  }, [deadlineTick, listing.collectionDeadline]);

  return (
    <article className="listing-card">
      <div className="listing-card-header">
        <div className="listing-card-heading">
          <div className="listing-card-tags">
            <span className="listing-category-tag">
              <Tag
                size={12}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{listing.category}</span>
            </span>

            <StatusBadge status={displayedStatus} />
          </div>

          <h3 className="listing-card-title">
            {listing.foodName}
          </h3>

          {showBusinessName && (
            <span className="listing-card-business">
              {listing.businessName}
            </span>
          )}
        </div>
      </div>

      {listing.description && (
        <p className="listing-card-description">
          {listing.description}
        </p>
      )}

      <ListingQuantityBreakdown listing={listing} />

      <dl className="listing-meta-list">
        <div className="listing-meta-item">
          <dt className="sr-only">Collection deadline</dt>

          <Clock
            size={14}
            strokeWidth={2}
            aria-hidden="true"
          />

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

          <MapPin
            size={14}
            strokeWidth={2}
            aria-hidden="true"
          />

          <dd>{listing.pickupAddress}</dd>
        </div>

        {listing.expiryDate && (
          <div className="listing-meta-item">
            <dt className="sr-only">Use-by date</dt>

            <CalendarDays
              size={14}
              strokeWidth={2}
              aria-hidden="true"
            />

            <dd>Use by {listing.expiryDate}</dd>
          </div>
        )}

        {listing.storageInfo && (
          <div className="listing-meta-item">
            <dt className="sr-only">Storage information</dt>

            <ThermometerSnowflake
              size={14}
              strokeWidth={2}
              aria-hidden="true"
            />

            <dd>{listing.storageInfo}</dd>
          </div>
        )}

        {listing.allergenInfo && (
          <div className="listing-meta-item">
            <dt className="sr-only">Allergen information</dt>

            <AlertTriangle
              size={14}
              strokeWidth={2}
              aria-hidden="true"
            />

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
          {canRequest && onRequest && (
            <Button
              variant="basil"
              size="sm"
              disabled={requestSubmitted}
              onClick={() => onRequest(listing)}
            >
              {requestSubmitted
                ? "Request submitted"
                : "Request donation"}
            </Button>
          )}

          {onEdit && canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(listing)}
            >
              <Pencil
                size={14}
                strokeWidth={2.2}
                aria-hidden="true"
              />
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
              <XCircle
                size={14}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>Close listing</span>
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
