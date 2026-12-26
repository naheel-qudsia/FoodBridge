import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import type { FoodListing } from "../../food-listings/listings.types";

interface DonationRequestFormProps {
  listing: FoodListing;
  availableQuantity: number;
  onSubmit: (requestedQuantity: number) => Promise<void>;
  onCancel: () => void;
}

export default function DonationRequestForm({
  listing,
  availableQuantity,
  onSubmit,
  onCancel,
}: DonationRequestFormProps) {
  const [quantity, setQuantity] = useState(
    String(Math.min(20, Math.max(1, availableQuantity)))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      setError("Enter a whole number greater than zero.");
      return;
    }
    if (qty > availableQuantity) {
      setError(`You can request up to ${availableQuantity} ${listing.unit}.`);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(qty);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit donation request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }} noValidate>
      {error && <ErrorMessage message={error} />}

      <Input
        label={`Quantity to request (${listing.unit})`}
        name="requestedQuantity"
        type="number"
        min={1}
        max={availableQuantity}
        required
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        hint={`${availableQuantity} ${listing.unit} currently unreserved at ${listing.businessName}.`}
      />

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
        <Button variant="outline" onClick={onCancel}>
          Back
        </Button>
        <Button
          type="submit"
          variant="basil"
          disabled={availableQuantity <= 0}
          loading={submitting}
        >
          Send donation request
        </Button>
      </div>
    </form>
  );
}
