import type { QueryResultRow } from "pg";
import type { RequestStatus } from "../donation-requests/requests.types";

export type ConfirmationType = "business_handover" | "recipient_receipt";

export interface ConfirmationRequestContextRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  request_status: RequestStatus;
  collection_deadline_passed: boolean;
  business_id: number;
  business_user_id: number;
  receiving_organization_id: number;
  organization_user_id: number;
}

export interface CollectionConfirmationRow extends QueryResultRow {
  confirmation_id: number;
  request_id: number;
  confirmation_type: ConfirmationType;
  confirmed_by_user_id: number;
  note: string | null;
  confirmed_at: string | Date;
}

export interface CollectionConfirmationItem {
  id: number;
  requestId: number;
  confirmationType: ConfirmationType;
  confirmedByUserId: number;
  note: string;
  confirmedAt: string;
}

export interface ConfirmCollectionResult {
  confirmations: {
    businessHandover: CollectionConfirmationItem | null;
    recipientReceipt: CollectionConfirmationItem | null;
  };
  alreadyConfirmed: boolean;
  completed: boolean;
}

export interface ReportNotCollectedResult {
  requestId: number;
  requestStatus: "not_collected";
  scheduleStatus: "missed";
  releasedQuantity: number;
}