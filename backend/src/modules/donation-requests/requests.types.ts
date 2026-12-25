import type { QueryResultRow } from "pg";

// Possible donation request statuses
export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

// Information received when an NGO submits a donation request
export interface CreateDonationRequestInput {
  listingId: number;
  requestedQuantity: number;
  requestMessage?: string;
}

// Structure of a donation request retrieved from PostgreSQL
export interface DonationRequestRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  receiving_organization_id: number;
  requested_quantity: string | number;
  request_message: string | null;
  request_status: RequestStatus;
  reviewed_by_user_id: number | null;
  decision_note: string | null;
  submitted_at: string | Date;
  reviewed_at: string | Date | null;
  updated_at: string | Date;
}