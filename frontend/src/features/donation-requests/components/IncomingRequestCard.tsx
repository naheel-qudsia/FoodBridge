
import {
  Building2,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
} from "lucide-react";

import Button from "../../../components/common/Button";

import { formatQuantity } from "../../food-listings/listing-quantities";

import type {
  IncomingDonationRequest,
  DonationRequestStatus,
} from "../requests.types";

interface IncomingRequestCardProps {
  request: IncomingDonationRequest;

  onApprove: (request: IncomingDonationRequest) => void;
  onStartReject: (requestId: number) => void;

  isRejecting: boolean;
  isProcessing: boolean;

  decisionNote: string;
  onDecisionNoteChange: (value: string) => void;

  onConfirmReject: () => void;
  onCancelReject: () => void;
}

const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  collected: "Collected",
  not_collected: "Not collected",
};

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatStatus(status: DonationRequestStatus): string {
  return STATUS_LABELS[status];
}

export default function IncomingRequestCard({
  request,
  onApprove,
  onStartReject,
  isRejecting,
  isProcessing,
  decisionNote,
  onDecisionNoteChange,
  onConfirmReject,
  onCancelReject,
}: IncomingRequestCardProps) {
  const organization = request.organization;

  const organizationAddress = [
    organization.address,
    organization.city,
    organization.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="incoming-request-card">
      {/* Card header */}
      <header className="incoming-request-header">
        <div className="incoming-request-heading">
          <div className="incoming-request-tags">
            <span className="incoming-request-category">
              {request.category}
            </span>

            {request.condition && (
              <span className="incoming-request-condition">
                {request.condition}
              </span>
            )}
          </div>

          <h3>{request.foodName}</h3>

          <p className="incoming-request-business">
            Your listing · {request.businessName}
          </p>
        </div>

        <div className="incoming-request-header-meta">
          <span
            className={`incoming-request-status incoming-request-status--${request.status}`}
          >
            {formatStatus(request.status)}
          </span>

          <span className="incoming-request-reference">
            Request #{request.id}
          </span>
        </div>
      </header>

      {/* Food description */}
      {request.description && (
        <p className="incoming-request-description">
          {request.description}
        </p>
      )}

      {/* Receiving organization */}
      <section className="incoming-request-organization">
        <div className="incoming-request-section-heading">
          <Building2 size={17} aria-hidden="true" />
          <h4>Receiving organization</h4>
        </div>

        <div className="incoming-request-organization-info">
          <strong>{organization.name}</strong>

          <span className="incoming-request-organization-type">
            {organization.type.replace(/_/g, " ")}
          </span>
        </div>

        <div className="incoming-request-contact-list">
          {organization.contactPhone && (
            <div className="incoming-request-contact-item">
              <Phone size={14} aria-hidden="true" />
              <span>{organization.contactPhone}</span>
            </div>
          )}

          {organization.contactEmail && (
            <div className="incoming-request-contact-item">
              <Mail size={14} aria-hidden="true" />
              <span>{organization.contactEmail}</span>
            </div>
          )}

          <div className="incoming-request-contact-item">
            <MapPin size={14} aria-hidden="true" />
            <span>
              {organizationAddress || "Organization address not provided"}
            </span>
          </div>
        </div>
      </section>

      {/* Requested and available quantities */}
      <section
        className="incoming-request-quantity-grid"
        aria-label="Request quantities"
      >
        <div className="incoming-request-quantity requested">
          <span>Requested quantity</span>
          <strong>
            {formatQuantity(request.requestedQuantity)}{" "}
            {request.unit}
          </strong>
        </div>

        <div className="incoming-request-quantity available">
          <span>Currently available</span>
          <strong>
            {formatQuantity(request.availableQuantity)}{" "}
            {request.unit}
          </strong>
        </div>
      </section>

      {/* Request information */}
      <section className="incoming-request-details">
        <div className="incoming-request-detail-item">
          <CalendarDays size={15} aria-hidden="true" />
          <span>
            <strong>Submitted:</strong>{" "}
            {formatDate(request.submittedAt)}
          </span>
        </div>

        <div className="incoming-request-detail-item">
          <Clock size={15} aria-hidden="true" />
          <span>
            <strong>Collection deadline:</strong>{" "}
            {formatDate(request.collectionDeadline)}
          </span>
        </div>

        <div className="incoming-request-detail-item">
          <MapPin size={15} aria-hidden="true" />
          <span>
            <strong>Pickup location:</strong>{" "}
            {request.pickupAddress}
          </span>
        </div>

        {request.expiryDate && (
          <div className="incoming-request-detail-item">
            <Package size={15} aria-hidden="true" />
            <span>
              <strong>Food expiry:</strong>{" "}
              {formatDate(request.expiryDate)}
            </span>
          </div>
        )}
      </section>

      {/* Organization message */}
      {request.requestMessage && (
        <section className="incoming-request-message">
          <div className="incoming-request-section-heading">
            <MessageSquareText size={15} aria-hidden="true" />
            <h4>Message from organization</h4>
          </div>

          <p>{request.requestMessage}</p>
        </section>
      )}

      {/* Rejection decision */}
      {request.status === "rejected" && request.decisionNote && (
        <section className="incoming-request-rejection-note">
          <strong>Rejection reason</strong>
          <p>{request.decisionNote}</p>
        </section>
      )}

      {/* Pickup instructions */}
      {request.pickupInstructions && (
        <section className="incoming-request-extra">
          <strong>Pickup instructions</strong>
          <p>{request.pickupInstructions}</p>
        </section>
      )}

      {/* Business actions */}
      {request.status === "pending" && (
        <footer className="incoming-request-actions">
          {!isRejecting ? (
            <>
              <Button
                variant="basil"
                size="sm"
                disabled={isProcessing}
                onClick={() => onApprove(request)}
              >
                Approve request
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={isProcessing}
                onClick={() => onStartReject(request.id)}
              >
                Reject request
              </Button>
            </>
          ) : (
            <div className="incoming-request-rejection-form">
              <label htmlFor={`decision-note-${request.id}`}>
                Rejection reason (optional)
              </label>

              <textarea
                id={`decision-note-${request.id}`}
                rows={3}
                maxLength={1000}
                placeholder="Explain why you are rejecting this request..."
                value={decisionNote}
                disabled={isProcessing}
                onChange={(event) =>
                  onDecisionNoteChange(event.target.value)
                }
              />

              <div className="incoming-request-rejection-actions">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isProcessing}
                  onClick={onCancelReject}
                >
                  Cancel
                </Button>

                <Button
                  variant="basil"
                  size="sm"
                  disabled={isProcessing}
                  onClick={onConfirmReject}
                >
                  {isProcessing ? "Rejecting..." : "Confirm rejection"}
                </Button>
              </div>
            </div>
          )}
        </footer>
      )}
    </article>
  );
}
