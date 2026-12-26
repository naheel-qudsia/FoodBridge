import type { QueryResultRow } from "pg";

export type CollectionConfirmationType =
  | "business_handover"
  | "recipient_receipt";

export interface CollectionConfirmationRow
  extends QueryResultRow {
  confirmation_id: number;
  request_id: number;
  confirmation_type: CollectionConfirmationType;
  confirmed_by_user_id: number;
  note: string | null;
  confirmed_at: Date;
}

export interface CreateCollectionConfirmationInput {
  requestId: number;
  confirmationType: CollectionConfirmationType;
  confirmedByUserId: number;
  note?: string | null;
}

export interface CollectionConfirmationResult {
  requestId: number;
  requestStatus: string;
  businessHandoverConfirmed: boolean;
  recipientReceiptConfirmed: boolean;
  collectionCompleted: boolean;
}