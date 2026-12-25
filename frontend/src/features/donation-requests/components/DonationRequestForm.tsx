
import { useState, type FormEvent } from "react";
import { Package, MapPin, Clock } from "lucide-react";

import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";

import ListingQuantityBreakdown from "../../food-listings/components/ListingQuantityBreakdown";
import { getListingQuantities } from "../../food-listings/listing-quantities";

import type { FoodListing } from "../../food-listings/listings.types";

import type {
  CreateDonationRequestPayload,
} from "../requests.types";

interface DonationRequestFormProps {
  listing: FoodListing;
  onSubmit: (
    payload: CreateDonationRequestPayload
  ) => Promise<void>;
  onCancel: () => void;
}

function formatDeadline(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function DonationRequestForm({
  listing,
  onSubmit,
  onCancel,
}: DonationRequestFormProps) {
  const [requestedQuantity, setRequestedQuantity] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const quantities = getListingQuantities(listing);
  const availableQuantity = quantities.available;

  const deadline = new Date(listing.collectionDeadline);
  const deadlinePassed =
    Number.isNaN(deadline.getTime()) ||
    deadline.getTime() <= Date.now();

  const expiryPassed =
    Boolean(listing.expiryDate) &&
    listing.expiryDate < new Date().toISOString().slice(0, 10);

  const canRequest =
    listing.status === "available" &&
    availableQuantity > 0 &&
    !deadlinePassed &&
    !expiryPassed;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const quantity = Number(requestedQuantity);
    const trimmedMessage = requestMessage.trim();

    // Validate quantity.
    if (
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      setError("Requested quantity must be greater than zero.");
      return;
    }

    // The backend supports a maximum of two decimal places.
    if (
      Math.abs(
        quantity * 100 - Math.round(quantity * 100)
      ) > 1e-8
    ) {
      setError(
        "Requested quantity can have at most 2 decimal places."
      );
      return;
    }

    // Validate available quantity.
    if (quantity > availableQuantity) {
      setError(
        `You cannot request more than ${availableQuantity} ${listing.unit}.`
      );
      return;
    }

    if (trimmedMessage.length > 1000) {
      setError("Your message cannot exceed 1000 characters.");
      return;
    }

    if (!canRequest) {
      setError(
        "This food listing is no longer available for requests."
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload: CreateDonationRequestPayload = {
        listingId: listing.id,
        requestedQuantity: quantity,
        ...(trimmedMessage
          ? { requestMessage: trimmedMessage }
          : {}),
      };

      await onSubmit(payload);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your donation request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="listing-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {error && (
        <ErrorMessage
          title="Request could not be submitted"
          message={error}
        />
      )}

      {/* Selected food information */}
      <section className="listing-card">
        <div className="listing-card-heading">
          <div className="listing-card-tags">
            <span className="listing-category-tag">
              {listing.category}
            </span>
            <span className="status-badge status-badge--available">
              {listing.status}
            </span>
          </div>

          <h3 className="listing-card-title">
            {listing.foodName}
          </h3>

          <span className="listing-card-business">
            Donated by {listing.businessName}
          </span>
        </div>

        {listing.description && (
          <p className="listing-card-description">
            {listing.description}
          </p>
        )}

        <ListingQuantityBreakdown
          listing={listing}
          variant="compact"
        />

        <div className="listing-meta-list">
          <div className="listing-meta-item">
            <Package size={14} aria-hidden="true" />
            <span>
              Available: {availableQuantity} {listing.unit}
            </span>
          </div>

          <div className="listing-meta-item">
            <MapPin size={14} aria-hidden="true" />
            <span>{listing.pickupAddress}</span>
          </div>

          <div className="listing-meta-item">
            <Clock size={14} aria-hidden="true" />
            <span>
              Collection deadline:{" "}
              {formatDeadline(listing.collectionDeadline)}
            </span>
          </div>
        </div>

        {listing.expiryDate && (
          <p className="listing-card-condition">
            Expiry date: {listing.expiryDate}
          </p>
        )}
      </section>

      {!canRequest && (
        <ErrorMessage
          title="Donation unavailable"
          message="This donation cannot currently accept new requests."
        />
      )}

      {/* Requested quantity */}
      <Input
        label={`Requested quantity (${listing.unit})`}
        name="requestedQuantity"
        type="number"
        min="0.01"
        max={availableQuantity}
        step="0.01"
        required
        placeholder="Enter the quantity you need"
        hint={`You can request up to ${availableQuantity} ${listing.unit}.`}
        value={requestedQuantity}
        onChange={(event) =>
          setRequestedQuantity(event.target.value)
        }
      />

      {/* Optional request message */}
      <Input
        label="Message to the business"
        name="requestMessage"
        multiline
        placeholder="Explain your organization’s needs or provide additional information."
        value={requestMessage}
        onChange={(event) =>
          setRequestMessage(event.target.value)
        }
      />

      <p className="field-hint">
        Your request will be submitted with Pending status.
        The food quantity will not be reserved until the business
        approves your request.
      </p>

      {/* Form actions */}
      <div className="modal-footer">
        <Button
          variant="outline"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="basil"
          loading={submitting}
          disabled={!canRequest}
        >
          <span>Submit Donation Request</span>
        </Button>
      </div>
    </form>
  );
}
