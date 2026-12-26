import { useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import Input from "../../../components/common/Input";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime, formatEnumLabel, getDeadlineInfo } from "../../../lib/utils";
import type { UserRole } from "../../../types/user.types";
import CollectionConfirmationPanel from "../../collection-confirmations/components/CollectionConfirmationPanel";
import type { DonationRequest } from "../requests.types";

interface DonationRequestCardProps {
  request: DonationRequest;
  viewerRole: Exclude<UserRole, "admin">;
  onApprove?: (requestId: number) => Promise<void>;
  onReject?: (requestId: number, reason?: string) => Promise<void>;
  onCancel?: (requestId: number) => Promise<void>;
  onOpenChat: (requestId: number) => void;
  onUpdated?: (message: string) => void;
}

export default function DonationRequestCard({
  request,
  viewerRole,
  onApprove,
  onReject,
  onCancel,
  onOpenChat,
  onUpdated,
}: DonationRequestCardProps) {
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const deadline = getDeadlineInfo(request.collectionDeadline);

  async function runAction(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="request-card">
      <div className="request-card-top">
        <div>
          <h3>
            {request.foodName} — {request.requestedQuantity} {request.unit}
          </h3>
          <div className="request-card-meta">
            <span>
              {viewerRole === "business"
                ? `Requested by ${request.organizationName} (${formatEnumLabel(request.organizationType)})`
                : `From ${request.businessName}`}
            </span>
            <span>·</span>
            <span>{request.pickupAddress}</span>
            <span>·</span>
            <span>{deadline.label}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {deadline.isUrgent && request.status === "pending" && (
            <StatusBadge status="urgent" label="Collect tonight" />
          )}
          <StatusBadge status={request.status} />
        </div>
      </div>

      {request.decisionReason && (
        <p style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
          Note: {request.decisionReason}
        </p>
      )}

      <div className="request-card-actions">
        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
          Submitted {formatDateTime(request.createdAt)} · Pickup notes: {request.pickupInstructions}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="outline" size="sm" onClick={() => onOpenChat(request.id)}>
            Open chat
          </Button>

          {viewerRole === "business" && request.status === "pending" && onApprove && onReject && (
            <>
              <Button
                variant="basil"
                size="sm"
                disabled={busy}
                onClick={() => runAction(() => onApprove(request.id))}
              >
                Approve &amp; reserve
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setRejectReason("");
                  setRejectOpen(true);
                }}
              >
                Reject
              </Button>
            </>
          )}

          {viewerRole === "receiving_organization" && request.status === "pending" && onCancel && (
            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => runAction(() => onCancel(request.id))}
            >
              Cancel request
            </Button>
          )}
        </div>
      </div>

      {(request.status === "approved" ||
        request.status === "collected" ||
        request.status === "not_collected") && (
        <div
          style={{
            paddingTop: 10,
            borderTop: "1px solid var(--color-sage-mist)",
          }}
        >
          <CollectionConfirmationPanel
            request={request}
            viewerRole={viewerRole}
            onUpdated={onUpdated}
          />
        </div>
      )}

      <ConfirmDialog
        open={rejectOpen}
        title={`Reject request from ${request.organizationName}?`}
        description="Optional note explains why the request could not be accommodated."
        confirmLabel="Reject request"
        destructive
        onConfirm={() => {
          if (!onReject) return;
          runAction(async () => {
            await onReject(request.id, rejectReason.trim() || undefined);
            setRejectOpen(false);
          });
        }}
        onCancel={() => setRejectOpen(false)}
      >
        <Input
          label="Optional reason"
          name="rejectReason"
          placeholder="e.g. Another shelter arrived earlier for this batch"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </ConfirmDialog>
    </article>
  );
}
