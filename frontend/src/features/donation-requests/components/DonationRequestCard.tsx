import {
  CalendarDays,
  Clock,
  MapPin,
  MessageSquareText,
  Package,
} from "lucide-react";

import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";

import { formatQuantity } from "../../food-listings/listing-quantities";

import type {
  DonationRequest,
  DonationRequestStatus,
} from "../requests.types";

interface DonationRequestCardProps {
  request: DonationRequest;
  onCancel: (request: DonationRequest) => void;
}

const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  collected: "Collected",
  not_collected: "Not collected",
};

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDateOnly(value: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(`${value.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
}

export default function DonationRequestCard({
  request,
  onCancel,
}: DonationRequestCardProps) {
  const canCancel = request.status === "pending";

  const decisionHeading =
    request.status === "rejected"
      ? "Reason for rejection"
      : request.status === "approved"
        ? "Business response"
        : "Business response";

  return (
    <article className="listing-card request-card">
      <div className="request-card-header">
        <div className="request-card-heading">
          <div className="listing-card-tags">
            <span className="listing-category-tag">
              {request.category}
            </span>

            <StatusBadge
              status={request.status}
              label={STATUS_LABELS[request.status]}
            />
          </div>

          <h3 className="listing-card-title">
            {request.foodName}
          </h3>

          <span className="listing-card-business">
            Donated by {request.businessName}
          </span>
        </div>

        <span className="request-reference">
          Request #{request.id}
        </span>
      </div>

      {request.description && (
        <p className="listing-card-description">
          {request.description}
        </p>
      )}

      <div className="request-quantity-panel">
        <div className="request-quantity-item">
          <span>Requested quantity</span>
          <strong>
            {formatQuantity(request.requestedQuantity)}{" "}
            {request.unit}
          </strong>
        </div>

        <div className="request-quantity-item">
          <span>Current available quantity</span>
          <strong>
            {formatQuantity(request.availableQuantity)}{" "}
            {request.unit}
          </strong>
        </div>
      </div>

      <div className="listing-meta-list">
        <div className="listing-meta-item">
          <CalendarDays size={14} aria-hidden="true" />
          <span>
            Submitted: {formatDateTime(request.submittedAt)}
          </span>
        </div>

        <div className="listing-meta-item">
          <Clock size={14} aria-hidden="true" />
          <span>
            Collection deadline:{" "}
            {formatDateTime(request.collectionDeadline)}
          </span>
        </div>

        <div className="listing-meta-item">
          <MapPin size={14} aria-hidden="true" />
          <span>{request.pickupAddress}</span>
        </div>

        <div className="listing-meta-item">
          <Package size={14} aria-hidden="true" />
          <span>
            Food expiry: {formatDateOnly(request.expiryDate)}
          </span>
        </div>
      </div>

      {request.requestMessage && (
        <div className="request-message">
          <div className="request-message-heading">
            <MessageSquareText
              size={14}
              aria-hidden="true"
            />
            <strong>Your message to the business</strong>
          </div>

          <p>{request.requestMessage}</p>
        </div>
      )}

      {request.decisionNote && (
        <div className="request-decision-note">
          <strong>{decisionHeading}</strong>
          <p>{request.decisionNote}</p>
        </div>
      )}

      {request.pickupInstructions && (
        <div className="request-extra-information">
          <strong>Pickup instructions</strong>
          <p>{request.pickupInstructions}</p>
        </div>
      )}

      {canCancel && (
        <div className="request-card-actions">
          <Button
            variant="danger"
            size="sm"
            onClick={() => onCancel(request)}
          >
            Cancel request
          </Button>
        </div>
      )}
    </article>
  );
}

//