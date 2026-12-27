import { CalendarClock, Clock, FileText, MapPin, Pencil } from "lucide-react";
import { useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime } from "../../../lib/utils";
import { reportNotCollectedApi } from "../../collection-confirmations/confirmations.api";
import CollectionConfirmationPanel from "../../collection-confirmations/components/CollectionConfirmationPanel";
import type { ConfirmCollectionResult } from "../../collection-confirmations/confirmations.types";
import type { NotCollectedResult } from "../../collection-confirmations/confirmations.api";
import type { PickupSchedule } from "../pickups.types";

interface PickupCardProps {
  schedule: PickupSchedule;
  isBusiness: boolean;
  onEdit?: (schedule: PickupSchedule) => void;
  onConfirmed?: (scheduleId: number, result: ConfirmCollectionResult) => void;
  onReportedNotCollected?: (
    scheduleId: number,
    result: NotCollectedResult
  ) => void;
}

export default function PickupCard({
  schedule,
  isBusiness,
  onEdit,
  onConfirmed,
  onReportedNotCollected,
}: PickupCardProps) {
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState("");
  const canEdit =
    isBusiness &&
    schedule.requestStatus === "approved" &&
    schedule.confirmations.businessHandover === null &&
    schedule.confirmations.recipientReceipt === null;
  const canReportNotCollected =
    schedule.requestStatus === "approved" &&
    schedule.scheduleStatus === "scheduled" &&
    schedule.confirmations.businessHandover === null &&
    schedule.confirmations.recipientReceipt === null;

  async function handleReportNotCollected() {
    setReporting(true);
    setReportError("");
    try {
      const result = await reportNotCollectedApi(schedule.requestId);
      onReportedNotCollected?.(schedule.id, result);
      setReportDialogOpen(false);
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Could not report this donation as not collected."
      );
    } finally {
      setReporting(false);
    }
  }

  return (
    <article className="listing-card">
      <div className="listing-card-tags">
        <span className="listing-category-tag">
          <CalendarClock size={12} strokeWidth={2.2} aria-hidden="true" />
          <span>Request #{schedule.requestId}</span>
        </span>
        <StatusBadge status={schedule.scheduleStatus} />
      </div>

      <div>
        <h3 className="listing-card-title">{schedule.foodName}</h3>
        <span className="listing-card-business">
          {isBusiness ? schedule.organizationName : schedule.businessName} ·{" "}
          {schedule.requestedQuantity} {schedule.unit}
        </span>
      </div>

      <dl className="listing-meta-list">
        <div className="listing-meta-item">
          <dt className="sr-only">Pickup date and time</dt>
          <Clock size={14} strokeWidth={2} aria-hidden="true" />
          <dd className="listing-deadline">
            {schedule.pickupDate} · {schedule.pickupStartTime} –{" "}
            {schedule.pickupEndTime}
          </dd>
        </div>

        <div className="listing-meta-item">
          <dt className="sr-only">Pickup location</dt>
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          <dd>{schedule.pickupAddress}</dd>
        </div>

        {schedule.notes && (
          <div className="listing-meta-item">
            <dt className="sr-only">Pickup instructions</dt>
            <FileText size={14} strokeWidth={2} aria-hidden="true" />
            <dd>{schedule.notes}</dd>
          </div>
        )}
      </dl>

      <div className="listing-card-condition">
        <span>Collection deadline:</span>{" "}
        {formatDateTime(schedule.collectionDeadline)}
      </div>

      <CollectionConfirmationPanel
        key={schedule.collectionDeadline}
        requestId={schedule.requestId}
        isBusiness={isBusiness}
        requestStatus={schedule.requestStatus}
        scheduleStatus={schedule.scheduleStatus}
        collectionDeadline={schedule.collectionDeadline}
        businessHandover={schedule.confirmations.businessHandover}
        recipientReceipt={schedule.confirmations.recipientReceipt}
        onConfirmed={(result) => onConfirmed?.(schedule.id, result)}
      />

      {canEdit && onEdit && (
        <div className="listing-card-actions">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(schedule)}
          >
            <Pencil size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Edit schedule</span>
          </Button>
        </div>
      )}

      {canReportNotCollected && (
        <div className="listing-card-actions">
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setReportError("");
              setReportDialogOpen(true);
            }}
          >
            <span>Report not collected</span>
          </Button>
        </div>
      )}

      {schedule.requestStatus === "not_collected" && (
        <p className="listing-card-condition" role="status">
          This donation was recorded as not collected. The reserved quantity
          was released.
        </p>
      )}

      {reportError && (
        <p className="form-error" role="alert">
          {reportError}
        </p>
      )}

      <ConfirmDialog
        open={reportDialogOpen}
        title="Report donation not collected?"
        message="This records the pickup as missed, marks the donation as not collected, and releases its reserved quantity. This cannot be undone."
        confirmLabel="Report not collected"
        variant="danger"
        loading={reporting}
        onConfirm={handleReportNotCollected}
        onCancel={() => setReportDialogOpen(false)}
      />
    </article>
  );
}
