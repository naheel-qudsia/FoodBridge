
import type { QueryResultRow } from "pg";

// Possible donation request statuses.
// "collected" is the persisted Completed outcome and requires both collection
// confirmations; "not_collected" is a missed-pickup exception with a release.
export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

// Information received when an NGO submits a request.
export interface CreateDonationRequestInput {
  listingId: number;
  requestedQuantity: number;
  requestMessage?: string;
}

// Donation request database row.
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

// Food listing information required for request submission.
export interface RequestListingRow extends QueryResultRow {
  listing_id: number;
  food_name: string;
  listing_status:
    | "available"
    | "fully_reserved"
    | "completed"
    | "closed"
    | "expired";
  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  collection_deadline: string | Date;
  expiry_date: string | Date | null;
  is_expired: boolean;
}

// Request ownership and current status.
export interface DonationRequestOwnershipRow extends QueryResultRow {
  request_id: number;
  request_status: RequestStatus;
}

// Request database row together with its food listing information.
export interface DonationRequestWithListingRow
  extends DonationRequestRow {
  food_name: string;
  description: string | null;
  category_name: string;
  unit_symbol: string;
  business_name: string;

  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  available_quantity: string | number;

  food_condition: string | null;
  collection_deadline: string | Date;
  pickup_address: string;
  pickup_instructions: string | null;
  storage_information: string | null;
  allergen_information: string | null;
  expiry_date: string | Date | null;

  listing_status: string;
}

// =========================================
// Business Incoming Donation Requests
// =========================================

// Database row returned when a Business retrieves
// requests submitted for its own food listings.
export interface IncomingDonationRequestRow
  extends DonationRequestRow {
  // Food listing information.
  business_id: number;
  business_name: string;

  food_name: string;
  description: string | null;
  category_name: string;
  unit_symbol: string;

  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  available_quantity: string | number;

  food_condition: string | null;
  collection_deadline: string | Date;
  pickup_address: string;
  pickup_instructions: string | null;
  expiry_date: string | Date | null;
  listing_status: string;

  // Receiving Organization information.
  organization_name: string;
  organization_type: string;
  organization_contact_phone: string | null;
  organization_contact_email: string | null;
  organization_address: string;
  organization_city: string | null;
  organization_country: string | null;
}
