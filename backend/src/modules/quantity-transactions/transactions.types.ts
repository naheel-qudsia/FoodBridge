import type { QueryResultRow } from "pg";

// Transaction types supported by the current database schema.
export type QuantityTransactionType =
  | "reservation"
  | "release"
  | "collection"
  | "adjustment";

// Request statuses relevant to quantity operations.
export type QuantityRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

// Listing statuses relevant to quantity operations.
export type QuantityListingStatus =
  | "available"
  | "fully_reserved"
  | "completed"
  | "closed"
  | "expired";

// Database row from listing_quantity_transactions.
export interface QuantityTransactionRow extends QueryResultRow {
  transaction_id: number;
  listing_id: number;
  request_id: number | null;
  transaction_type: QuantityTransactionType;
  quantity: string | number;
  performed_by_user_id: number | null;
  notes: string | null;
  created_at: string | Date;
}

// Request and listing information locked during a
// quantity operation.
export interface LockedRequestQuantityRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  requested_quantity: string | number;
  request_status: QuantityRequestStatus;
  collection_deadline_passed: boolean;

  business_id: number;

  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;

  listing_status: QuantityListingStatus;
  collection_deadline: string | Date;
  expiry_date: string | Date | null;
}

// Input used to record a quantity transaction.
export interface CreateQuantityTransactionInput {
  listingId: number;
  requestId: number | null;
  transactionType: QuantityTransactionType;
  quantity: number;
  performedByUserId: number | null;
  notes?: string | null;
}

// Input for reserving a request's quantity.
export interface ReserveRequestQuantityInput {
  requestId: number;
  businessId: number;
  performedByUserId: number;
}

// Input for releasing a previously reserved quantity.
export interface ReleaseRequestQuantityInput {
  requestId: number;
  receivingOrganizationId: number;
  performedByUserId: number | null;
  targetStatus: "cancelled" | "not_collected";
  notes?: string | null;
}

// Input for recording a completed collection.
export interface CollectRequestQuantityInput {
  requestId: number;
  businessId: number;
  performedByUserId: number;
  notes?: string | null;
}

// Result returned after a quantity operation.
export interface QuantityOperationResult {
  requestId: number;
  listingId: number;
  quantity: number;
  totalQuantity: number;
  reservedQuantity: number;
  collectedQuantity: number;
  availableQuantity: number;
  requestStatus: QuantityRequestStatus;
  listingStatus: QuantityListingStatus;
}