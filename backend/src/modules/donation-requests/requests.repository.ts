import { query } from "../../config/database";

import type {
  CreateDonationRequestInput,
  DonationRequestOwnershipRow,
  DonationRequestRow,
  DonationRequestWithListingRow,
  IncomingDonationRequestRow,
  RequestListingRow,
} from "./requests.types";

export const donationRequestsRepository = {
  // Find a listing before an organization submits a request.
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
         collection_deadline,
         expiry_date,
         (
           expiry_date IS NOT NULL
           AND expiry_date < CURRENT_DATE
         ) AS is_expired
       FROM food_listings
       WHERE listing_id = $1
       LIMIT 1`,
      [listingId]
    );

    return result.rows[0] ?? null;
  },

  // Create a pending donation request.
  // The database default supplies request_status = 'pending'.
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

  // Retrieve requests belonging to one Receiving Organization.
  async listByReceivingOrganizationId(
    receivingOrganizationId: number
  ): Promise<DonationRequestWithListingRow[]> {
    const result = await query<DonationRequestWithListingRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.receiving_organization_id,
         dr.requested_quantity,
         dr.request_message,
         dr.request_status,
         dr.reviewed_by_user_id,
         dr.decision_note,
         dr.submitted_at,
         dr.reviewed_at,
         dr.updated_at,

         fl.food_name,
         fl.description,
         fc.category_name,
         mu.unit_symbol,
         b.business_name,

         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,

         GREATEST(
           fl.total_quantity
           - fl.reserved_quantity
           - fl.collected_quantity,
           0
         ) AS available_quantity,

         fl.food_condition,
         fl.collection_deadline,
         fl.pickup_address,
         fl.pickup_instructions,
         fl.storage_information,
         fl.allergen_information,
         fl.expiry_date,
         fl.listing_status

       FROM donation_requests dr

       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id

       JOIN businesses b
         ON b.business_id = fl.business_id

       JOIN food_categories fc
         ON fc.category_id = fl.category_id

       JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id

       WHERE dr.receiving_organization_id = $1

       ORDER BY
         dr.submitted_at DESC,
         dr.request_id DESC`,
      [receivingOrganizationId]
    );

    return result.rows;
  },

  // Retrieve all incoming requests for one Business.
  // The business ID comes from the authenticated user's profile.
  async listIncomingByBusinessId(
    businessId: number
  ): Promise<IncomingDonationRequestRow[]> {
    const result = await query<IncomingDonationRequestRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.receiving_organization_id,
         dr.requested_quantity,
         dr.request_message,
         dr.request_status,
         dr.reviewed_by_user_id,
         dr.decision_note,
         dr.submitted_at,
         dr.reviewed_at,
         dr.updated_at,

         b.business_id,
         b.business_name,

         fl.food_name,
         fl.description,
         fc.category_name,
         mu.unit_symbol,

         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,

         GREATEST(
           fl.total_quantity
           - fl.reserved_quantity
           - fl.collected_quantity,
           0
         ) AS available_quantity,

         fl.food_condition,
         fl.collection_deadline,
         fl.pickup_address,
         fl.pickup_instructions,
         fl.expiry_date,
         fl.listing_status,

         ro.organization_name,
         ro.organization_type,
         ro.contact_phone AS organization_contact_phone,
         ro.contact_email AS organization_contact_email,
         ro.address AS organization_address,
         ro.city AS organization_city,
         ro.country AS organization_country

       FROM donation_requests dr

       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id

       JOIN businesses b
         ON b.business_id = fl.business_id

       JOIN receiving_organizations ro
         ON ro.receiving_organization_id =
            dr.receiving_organization_id

       JOIN food_categories fc
         ON fc.category_id = fl.category_id

       JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id

       WHERE b.business_id = $1

       ORDER BY
         dr.submitted_at DESC,
         dr.request_id DESC`,
      [businessId]
    );

    return result.rows;
  },

  // Find a request only when it belongs to the organization.
  async findByIdForOrganization(
    requestId: number,
    receivingOrganizationId: number
  ): Promise<DonationRequestOwnershipRow | null> {
    const result = await query<DonationRequestOwnershipRow>(
      `SELECT
         request_id,
         request_status
       FROM donation_requests
       WHERE request_id = $1
         AND receiving_organization_id = $2
       LIMIT 1`,
      [requestId, receivingOrganizationId]
    );

    return result.rows[0] ?? null;
  },

  // Find a request only when it belongs to this Business.
  async findByIdForBusiness(
    requestId: number,
    businessId: number
  ): Promise<DonationRequestOwnershipRow | null> {
    const result = await query<DonationRequestOwnershipRow>(
      `SELECT
         dr.request_id,
         dr.request_status
       FROM donation_requests dr

       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id

       WHERE dr.request_id = $1
         AND fl.business_id = $2

       LIMIT 1`,
      [requestId, businessId]
    );

    return result.rows[0] ?? null;
  },

  // Atomically cancel a pending request belonging to the organization.
  async cancelPending(
    requestId: number,
    receivingOrganizationId: number
  ): Promise<DonationRequestRow | null> {
    const result = await query<DonationRequestRow>(
      `UPDATE donation_requests
       SET
         request_status = 'cancelled',
         updated_at = NOW()
       WHERE request_id = $1
         AND receiving_organization_id = $2
         AND request_status = 'pending'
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
      [requestId, receivingOrganizationId]
    );

    return result.rows[0] ?? null;
  },

  // Atomically reject a pending request belonging to the Business.
  async rejectPending(
    requestId: number,
    businessId: number,
    reviewedByUserId: number,
    decisionNote: string | null
  ): Promise<DonationRequestRow | null> {
    const result = await query<DonationRequestRow>(
      `UPDATE donation_requests AS dr
       SET
         request_status = 'rejected',
         reviewed_by_user_id = $3,
         decision_note = $4,
         reviewed_at = NOW(),
         updated_at = NOW()

       FROM food_listings fl

       WHERE dr.request_id = $1
         AND fl.listing_id = dr.listing_id
         AND fl.business_id = $2
         AND dr.request_status = 'pending'

       RETURNING
         dr.request_id,
         dr.listing_id,
         dr.receiving_organization_id,
         dr.requested_quantity,
         dr.request_message,
         dr.request_status,
         dr.reviewed_by_user_id,
         dr.decision_note,
         dr.submitted_at,
         dr.reviewed_at,
         dr.updated_at`,
      [
        requestId,
        businessId,
        reviewedByUserId,
        decisionNote,
      ]
    );

    return result.rows[0] ?? null;
  },
};