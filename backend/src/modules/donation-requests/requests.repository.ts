
import { query } from "../../config/database";
import type { QueryResultRow } from "pg";
import type {
  CreateDonationRequestInput,
  DonationRequestRow,
} from "./requests.types";

// Food listing information needed before submitting a request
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
}

export const donationRequestsRepository = {
  // Find a listing before an organization submits a request
  async findListingForRequest(
    listingId: number
  ): Promise<RequestListingRow | null> {
    const result = await query<RequestListingRow>(
      `SELECT
         listing_id,
         food_name,
         listing_status,
         total_quantity,
         reserved_quantity,
         collected_quantity,
         collection_deadline
       FROM food_listings
       WHERE listing_id = $1
       LIMIT 1`,
      [listingId]
    );

    return result.rows[0] ?? null;
  },

  // Create a pending donation request
  async create(
    receivingOrganizationId: number,
    input: CreateDonationRequestInput
  ): Promise<DonationRequestRow> {
    const result = await query<DonationRequestRow>(
      `INSERT INTO donation_requests (
         listing_id,
         receiving_organization_id,
         requested_quantity,
         request_message
       )
       VALUES ($1, $2, $3, $4)
       RETURNING
         request_id,
         listing_id,
         receiving_organization_id,
         requested_quantity,
         request_message,
         request_status,
         reviewed_by_user_id,
         decision_note,
         submitted_at,
         reviewed_at,
         updated_at`,
      [
        input.listingId,
        receivingOrganizationId,
        input.requestedQuantity,
        input.requestMessage?.trim() || null,
      ]
    );

    const createdRequest = result.rows[0];

    if (!createdRequest) {
      throw new Error("Failed to create donation request.");
    }

    return createdRequest;
  },
};
