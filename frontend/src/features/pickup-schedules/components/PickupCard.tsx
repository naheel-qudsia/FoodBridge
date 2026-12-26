import { CalendarClock, Clock, FileText, MapPin, Pencil } from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime } from "../../../lib/utils";
import CollectionConfirmationPanel from "../../collection-confirmations/components/CollectionConfirmationPanel";
import type { ConfirmCollectionResult } from "../../collection-confirmations/confirmations.types";
import type { PickupSchedule } from "../pickups.types";

interface PickupCardProps {
  schedule: PickupSchedule;
  isBusiness: boolean;
  onEdit?: (schedule: PickupSchedule) => void;
  onConfirmed?: (scheduleId: number, result: ConfirmCollectionResult) => void;
}

export default function PickupCard({
  schedule,
  isBusiness,
  onEdit,
  onConfirmed,
}: PickupCardProps) {
  const canEdit = isBusiness && schedule.requestStatus === "approved";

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
        requestId={schedule.requestId}
        isBusiness={isBusiness}
        requestStatus={schedule.requestStatus}
        scheduleStatus={schedule.scheduleStatus}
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
    </article>
  );
}
