import type { PickupConfirmationSummary } from "../pickup-schedules/pickups.types";

export interface CollectionConfirmationRecord
  extends PickupConfirmationSummary {
  id: number;
  requestId: number;
  confirmationType: "business_handover" | "recipient_receipt";
  note: string;
}

export interface ConfirmCollectionResult {
  confirmations: {
    businessHandover: CollectionConfirmationRecord | null;
    recipientReceipt: CollectionConfirmationRecord | null;
  };
  alreadyConfirmed: boolean;
  completed: boolean;
}