import { useState } from "react";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import type { UserRole } from "../../../types/user.types";
import type { DonationRequest } from "../../donation-requests/requests.types";
import {
  confirmHandoverApi,
  confirmReceiptApi,
  markNotCollectedApi,
} from "../api/confirmations.api";

interface CollectionConfirmationPanelProps {
  request: DonationRequest;
  viewerRole: UserRole;
  onUpdated?: (message: string) => void;
}

export default function CollectionConfirmationPanel({
  request,
  viewerRole,
  onUpdated,
}: CollectionConfirmationPanelProps) {
  const [busy, setBusy] = useState(false);
  const [confirmNotCollectedOpen, setConfirmNotCollectedOpen] = useState(false);

  if (
    request.status !== "approved" &&
    request.status !== "collected" &&
    request.status !== "not_collected"
  ) {
    return null;
  }

  async function handleConfirm() {
    setBusy(true);
    try {
      if (viewerRole === "business") {
        const res = await confirmHandoverApi(request.id);
        onUpdated?.(
          res.status === "collected"
            ? "Handover and receipt both confirmed. Collection completed."
            : "Handover confirmed. Waiting for receiving organization to confirm receipt."
        );
      } else if (viewerRole === "receiving_organization") {
        const res = await confirmReceiptApi(request.id);
        onUpdated?.(
          res.status === "collected"
            ? "Receipt and handover both confirmed. Collection completed."
            : "Receipt confirmed. Waiting for business to confirm handover."
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkNotCollected() {
    setBusy(true);
    try {
      await markNotCollectedApi(request.id);
      setConfirmNotCollectedOpen(false);
      onUpdated?.("Marked as not collected; reserved units returned to listing stock.");
    } finally {
      setBusy(false);
    }
  }

  const viewerConfirmed =
    viewerRole === "business" ? request.businessConfirmed : request.organizationConfirmed;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
      }}
    >
      <div className="handoff-progress" aria-label="Collection confirmation progress">
        <span className={`handoff-step ${request.businessConfirmed ? "is-done" : ""}`}>
          {request.businessConfirmed ? "Business handed over" : "Awaiting business handover"}
        </span>
        <span className={`handoff-step ${request.organizationConfirmed ? "is-done" : ""}`}>
          {request.organizationConfirmed
            ? "Organization confirmed receipt"
            : "Awaiting receipt confirmation"}
        </span>
      </div>

      {request.status === "approved" && viewerRole !== "admin" && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            variant={viewerConfirmed ? "outline" : "basil"}
            size="sm"
            disabled={busy || viewerConfirmed}
            onClick={handleConfirm}
          >
            {viewerRole === "business"
              ? request.businessConfirmed
                ? "Handover confirmed"
                : "Confirm handover"
              : request.organizationConfirmed
              ? "Receipt confirmed"
              : "Confirm receipt"}
          </Button>

          {viewerRole === "business" && (
            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => setConfirmNotCollectedOpen(true)}
            >
              Mark not collected
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmNotCollectedOpen}
        title="Mark reservation as not collected?"
        description={`This releases ${request.requestedQuantity} ${request.unit} back into available stock if the pickup window was missed.`}
        confirmLabel="Mark not collected"
        destructive
        onConfirm={handleMarkNotCollected}
        onCancel={() => setConfirmNotCollectedOpen(false)}
      />
    </div>
  );
}
