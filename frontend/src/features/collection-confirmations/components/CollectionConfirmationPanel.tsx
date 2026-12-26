import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import Button from "../../../components/common/Button";
import type { PickupConfirmationSummary } from "../../pickup-schedules/pickups.types";
import { confirmCollectionApi } from "../confirmations.api";
import type { ConfirmCollectionResult } from "../confirmations.types";

interface CollectionConfirmationPanelProps {
  requestId: number;
  isBusiness: boolean;
  requestStatus: string;
  scheduleStatus: string;
  businessHandover: PickupConfirmationSummary | null;
  recipientReceipt: PickupConfirmationSummary | null;
  onConfirmed: (result: ConfirmCollectionResult) => void;
}

function formatConfirmedAt(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function CollectionConfirmationPanel({
  requestId,
  isBusiness,
  requestStatus,
  scheduleStatus,
  businessHandover,
  recipientReceipt,
  onConfirmed,
}: CollectionConfirmationPanelProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const confirmationType = isBusiness
    ? "business_handover"
    : "recipient_receipt";
  const ownConfirmation = isBusiness ? businessHandover : recipientReceipt;
  const canConfirm =
    requestStatus === "approved" && scheduleStatus === "scheduled";

  async function handleConfirm() {
    setError("");
    setIsSubmitting(true);
    try {
      const result = await confirmCollectionApi(requestId, confirmationType);
      onConfirmed(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not record collection confirmation."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function confirmationStatus(
    confirmation: PickupConfirmationSummary | null
  ) {
    return confirmation
      ? `Confirmed ${formatConfirmedAt(confirmation.confirmedAt)}`
      : "Awaiting confirmation";
  }

  return (
    <section className="listing-card-condition" aria-label="Collection confirmation">
      <div>
        <strong>Business handover:</strong>{" "}
        {confirmationStatus(businessHandover)}
      </div>
      <div>
        <strong>Organization receipt:</strong>{" "}
        {confirmationStatus(recipientReceipt)}
      </div>

      {canConfirm && !ownConfirmation && (
        <div className="listing-card-actions">
          <Button
            variant="basil"
            size="sm"
            className="collection-confirmation-button"
            loading={isSubmitting}
            onClick={() => void handleConfirm()}
          >
            <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>
              {isBusiness ? "Confirm food handed over" : "Confirm food received"}
            </span>
          </Button>
        </div>
      )}

      {ownConfirmation && (
        <p role="status">
          {isBusiness
            ? "You confirmed the food handover."
            : "You confirmed receipt of the food."}
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}