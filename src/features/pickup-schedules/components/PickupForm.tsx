import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import type { PickupSchedule, PickupSchedulePayload } from "../pickups.types";

interface PickupFormProps {
  pickup: PickupSchedule;
  onSubmit: (payload: PickupSchedulePayload) => Promise<void>;
  onCancel: () => void;
}

export default function PickupForm({ pickup, onSubmit, onCancel }: PickupFormProps) {
  const [scheduledDate, setScheduledDate] = useState(pickup.scheduledDate);
  const [timeWindowStart, setTimeWindowStart] = useState(pickup.timeWindowStart);
  const [timeWindowEnd, setTimeWindowEnd] = useState(pickup.timeWindowEnd);
  const [notes, setNotes] = useState(pickup.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!scheduledDate || !timeWindowStart || !timeWindowEnd) {
      setError("Provide date, start time, and end time for pickup.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        requestId: pickup.requestId,
        scheduledDate,
        timeWindowStart,
        timeWindowEnd,
        notes: notes.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update pickup schedule.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }} noValidate>
      {error && <ErrorMessage message={error} />}

      <Input
        label="Pickup date"
        name="scheduledDate"
        type="date"
        required
        value={scheduledDate}
        onChange={(e) => setScheduledDate(e.target.value)}
      />

      <div className="form-grid-2">
        <Input
          label="Window start"
          name="timeWindowStart"
          type="time"
          required
          value={timeWindowStart}
          onChange={(e) => setTimeWindowStart(e.target.value)}
        />
        <Input
          label="Window end"
          name="timeWindowEnd"
          type="time"
          required
          value={timeWindowEnd}
          onChange={(e) => setTimeWindowEnd(e.target.value)}
        />
      </div>

      <Input
        label="Driver / loading bay notes"
        name="notes"
        placeholder="e.g. Bring insulated crates for chilled dairy"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="modal-footer">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="basil" loading={saving}>
          Save pickup window
        </Button>
      </div>
    </form>
  );
}
