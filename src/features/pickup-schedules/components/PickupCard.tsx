import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { getDeadlineInfo } from "../../../lib/utils";
import type { UserRole } from "../../../types/user.types";
import CollectionConfirmationPanel from "../../collection-confirmations/components/CollectionConfirmationPanel";
import type { DonationRequest } from "../../donation-requests/requests.types";
import type { PickupSchedule } from "../pickups.types";

interface PickupCardProps {
  pickup: PickupSchedule;
  linkedRequest?: DonationRequest;
  viewerRole: Exclude<UserRole, "admin">;
  onEditWindow: (pickup: PickupSchedule) => void;
  onUpdated: (message: string) => void;
}

export default function PickupCard({
  pickup,
  linkedRequest,
  viewerRole,
  onEditWindow,
  onUpdated,
}: PickupCardProps) {
  const deadline = getDeadlineInfo(pickup.collectionDeadline);

  return (
    <article className="request-card">
      <div className="request-card-top">
        <div>
          <h3>
            {pickup.foodName} — {pickup.requestedQuantity} {pickup.unit}
          </h3>
          <div className="request-card-meta">
            <span>
              {pickup.businessName} to {pickup.organizationName}
            </span>
            <span>·</span>
            <span className="tabular-nums">
              {pickup.scheduledDate} · {pickup.timeWindowStart}–{pickup.timeWindowEnd}
            </span>
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: "var(--text-xs)",
              color: deadline.isUrgent ? "var(--color-tomato-ink)" : "var(--color-basil-muted)",
              fontWeight: deadline.isUrgent ? 600 : 400,
            }}
          >
            {deadline.label} · {pickup.pickupAddress} ({pickup.pickupInstructions})
          </div>
          {pickup.notes && (
            <div style={{ marginTop: 4, fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
              Notes: {pickup.notes}
            </div>
          )}
        </div>

        <StatusBadge status={pickup.status} />
      </div>

      <div className="request-card-actions">
        {linkedRequest ? (
          <CollectionConfirmationPanel
            request={linkedRequest}
            viewerRole={viewerRole}
            onUpdated={onUpdated}
          />
        ) : (
          <span style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
            Pickup window coordinated
          </span>
        )}

        {pickup.status !== "completed" && pickup.status !== "not_collected" && (
          <Button variant="outline" size="sm" onClick={() => onEditWindow(pickup)}>
            Reschedule window
          </Button>
        )}
      </div>
    </article>
  );
}
