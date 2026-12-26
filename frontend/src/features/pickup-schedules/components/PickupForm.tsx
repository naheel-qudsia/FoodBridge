import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { formatDateTime } from "../../../lib/utils";
import type {
  PickupSchedule,
  PickupScheduleFormPayload,
} from "../pickups.types";

interface PickupFormProps {
  foodName: string;
  organizationName: string;
  collectionDeadline: string;
  defaultAddress: string;
  initialSchedule?: PickupSchedule | null;
  onSubmit: (payload: PickupScheduleFormPayload) => Promise<void>;
  onCancel: () => void;
}

function getDefaultDate(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function PickupForm({
  foodName,
  organizationName,
  collectionDeadline,
  defaultAddress,
  initialSchedule,
  onSubmit,
  onCancel,
}: PickupFormProps) {
  const [pickupDate, setPickupDate] = useState(
    () => initialSchedule?.pickupDate ?? getDefaultDate()
  );
  const [pickupStartTime, setPickupStartTime] = useState(
    initialSchedule?.pickupStartTime ?? "17:00"
  );
  const [pickupEndTime, setPickupEndTime] = useState(
    initialSchedule?.pickupEndTime ?? "18:00"
  );
  const [pickupAddress, setPickupAddress] = useState(
    initialSchedule?.pickupAddress ?? defaultAddress
  );
  const [notes, setNotes] = useState(initialSchedule?.notes ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedAddress = pickupAddress.trim();

    if (!pickupDate || !pickupStartTime || !pickupEndTime) {
      setError("Pickup date, start time, and end time are required.");
      return;
    }

    if (pickupEndTime <= pickupStartTime) {
      setError("Pickup end time must be after pickup start time.");
      return;
    }

    const start = new Date(`${pickupDate}T${pickupStartTime}:00`);
    const end = new Date(`${pickupDate}T${pickupEndTime}:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Please enter a valid pickup date and time.");
      return;
    }

    if (start.getTime() <= Date.now()) {
      setError("Scheduled pickup date and time must not be in the past.");
      return;
    }

    const deadline = new Date(collectionDeadline);
    if (!Number.isNaN(deadline.getTime()) && end.getTime() > deadline.getTime()) {
      setError(
        `Pickup window must finish before the collection deadline (${formatDateTime(
          collectionDeadline
        )}).`
      );
      return;
    }

    if (trimmedAddress.length < 3) {
      setError("Pickup location must be at least 3 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        pickupDate,
        pickupStartTime,
        pickupEndTime,
        pickupAddress: trimmedAddress,
        notes: notes.trim() || undefined,
        timezoneOffsetMinutes: start.getTimezoneOffset(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save pickup schedule."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit} noValidate>
      <div className="account-summary">
        <div className="account-summary-grid">
          <div>
            <span className="account-summary-meta">Food listing</span>
            <strong>{foodName}</strong>
          </div>
          <div>
            <span className="account-summary-meta">Receiving organization</span>
            <strong>{organizationName}</strong>
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 12.5, color: "#4a5a50" }}>
          Collection deadline:{" "}
          <strong>{formatDateTime(collectionDeadline)}</strong>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <Input
        label="Pickup date"
        name="pickupDate"
        type="date"
        required
        value={pickupDate}
        onChange={(event) => setPickupDate(event.target.value)}
      />

      <div className="form-grid-2">
        <Input
          label="Start time"
          name="pickupStartTime"
          type="time"
          required
          value={pickupStartTime}
          onChange={(event) => setPickupStartTime(event.target.value)}
        />
        <Input
          label="End time"
          name="pickupEndTime"
          type="time"
          required
          value={pickupEndTime}
          onChange={(event) => setPickupEndTime(event.target.value)}
        />
      </div>

      <Input
        label="Pickup location"
        name="pickupAddress"
        required
        placeholder="Street, building, or entrance"
        value={pickupAddress}
        onChange={(event) => setPickupAddress(event.target.value)}
      />

      <Input
        label="Pickup instructions (optional)"
        name="notes"
        multiline
        placeholder="e.g. Ring the side delivery bell and ask for the shift manager."
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />

      <div className="modal-footer">
        <Button variant="outline" disabled={submitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="basil" loading={submitting}>
          {initialSchedule ? "Update pickup schedule" : "Save pickup schedule"}
        </Button>
      </div>
    </form>
  );
}

