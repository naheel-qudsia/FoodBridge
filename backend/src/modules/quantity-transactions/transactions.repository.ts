
import type {
  PoolClient,
  QueryResultRow,
} from "pg";

import { query } from "../../config/database";

import type {
  CreateQuantityTransactionInput,
  LockedRequestQuantityRow,
  QuantityTransactionRow,
  QuantityTransactionType,
} from "./transactions.types";

interface ListingQuantityUpdateRow extends QueryResultRow {
  listing_id: number;
}

// Repository for quantity operations and transaction history.
export const quantityTransactionsRepository = {
  async listApprovedRequestsPastDeadlineWithoutSchedule(): Promise<
    { request_id: number; receiving_organization_id: number }[]
  > {
    const result = await query<{
      request_id: number;
      receiving_organization_id: number;
    }>(
      `SELECT dr.request_id, dr.receiving_organization_id
       FROM donation_requests dr
       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id
       LEFT JOIN pickup_schedules ps
         ON ps.request_id = dr.request_id
       WHERE dr.request_status = 'approved'
         AND fl.collection_deadline <= NOW()
         AND ps.schedule_id IS NULL
         AND NOT EXISTS (
           SELECT 1
           FROM collection_confirmations cc
           WHERE cc.request_id = dr.request_id
         )
       ORDER BY fl.collection_deadline ASC, dr.request_id ASC`
    );
    return result.rows;
  },

  async getCollectionConfirmationCount(
    client: PoolClient,
    requestId: number
  ): Promise<number> {
    const result = await client.query<{ confirmation_count: number }>(
      `SELECT COUNT(*)::int AS confirmation_count
       FROM collection_confirmations
       WHERE request_id = $1`,
      [requestId]
    );
    return result.rows[0]?.confirmation_count ?? 0;
  },

  async getPickupScheduleStatus(
    client: PoolClient,
    requestId: number
  ): Promise<string | null> {
    const result = await client.query<{ schedule_status: string }>(
      `SELECT schedule_status
       FROM pickup_schedules
       WHERE request_id = $1
       LIMIT 1`,
      [requestId]
    );
    return result.rows[0]?.schedule_status ?? null;
  },

  // Lock the request and its listing before a Business quantity operation.
  async lockRequestForBusiness(
    client: PoolClient,
    requestId: number,
    businessId: number
  ): Promise<LockedRequestQuantityRow | null> {
    const result = await client.query<LockedRequestQuantityRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.requested_quantity,
         dr.request_status,

         fl.business_id,
         (fl.collection_deadline <= NOW()) AS collection_deadline_passed,
         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,
         fl.listing_status,
         fl.collection_deadline,
         fl.expiry_date

       FROM donation_requests dr

       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id

       WHERE dr.request_id = $1
         AND fl.business_id = $2

       FOR UPDATE OF dr, fl`,
      [requestId, businessId]
    );

    return result.rows[0] ?? null;
  },

  // Lock the request and its listing while verifying NGO ownership.
  async lockRequestForOrganization(
    client: PoolClient,
    requestId: number,
    receivingOrganizationId: number
  ): Promise<LockedRequestQuantityRow | null> {
    const result = await client.query<LockedRequestQuantityRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.requested_quantity,
         dr.request_status,

         fl.business_id,
         (fl.collection_deadline <= NOW()) AS collection_deadline_passed,
         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,
         fl.listing_status,
         fl.collection_deadline,
         fl.expiry_date

       FROM donation_requests dr

       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id

       WHERE dr.request_id = $1
         AND dr.receiving_organization_id = $2

       FOR UPDATE OF dr, fl`,
      [requestId, receivingOrganizationId]
    );

    return result.rows[0] ?? null;
  },

  // Check whether a transaction already exists for this request.
  async findByRequestAndType(
    client: PoolClient,
    requestId: number,
    transactionType: QuantityTransactionType
  ): Promise<QuantityTransactionRow | null> {
    const result = await client.query<QuantityTransactionRow>(
      `SELECT
         transaction_id,
         listing_id,
         request_id,
         transaction_type,
         quantity,
         performed_by_user_id,
         notes,
         created_at

       FROM listing_quantity_transactions

       WHERE request_id = $1
         AND transaction_type = $2

       ORDER BY transaction_id DESC
       LIMIT 1`,
      [requestId, transactionType]
    );

    return result.rows[0] ?? null;
  },

  // Increase reserved quantity after checking availability.
  async reserveListingQuantity(
    client: PoolClient,
    listingId: number,
    quantity: number
  ): Promise<boolean> {
    const result = await client.query<ListingQuantityUpdateRow>(
      `UPDATE food_listings

       SET
         reserved_quantity =
           reserved_quantity + $2::numeric,

         listing_status = CASE
           WHEN total_quantity
                - reserved_quantity
                - $2::numeric
                - collected_quantity = 0
             THEN 'fully_reserved'
           ELSE 'available'
         END,

         updated_at = NOW()

       WHERE listing_id = $1
         AND $2::numeric > 0

         AND (
           total_quantity
           - reserved_quantity
           - collected_quantity
         ) >= $2::numeric

         AND listing_status IN ('available', 'fully_reserved')
         AND collection_deadline > NOW()
         AND (
           expiry_date IS NULL
           OR expiry_date >= CURRENT_DATE
         )

       RETURNING listing_id`,
      [listingId, quantity]
    );

    return result.rows.length > 0;
  },

  // Restore a previously reserved quantity.
  async releaseListingQuantity(
    client: PoolClient,
    listingId: number,
    quantity: number
  ): Promise<boolean> {
    const result = await client.query<ListingQuantityUpdateRow>(
      `UPDATE food_listings

       SET
         reserved_quantity =
           reserved_quantity - $2::numeric,

         listing_status = CASE
           WHEN listing_status IN ('available', 'fully_reserved')
                AND collection_deadline <= NOW()
             THEN 'expired'

           WHEN listing_status IN ('available', 'fully_reserved')
             THEN CASE
               WHEN total_quantity
                    - reserved_quantity
                    + $2::numeric
                    - collected_quantity > 0
                 THEN 'available'
               ELSE 'fully_reserved'
             END
           ELSE listing_status
         END,

         updated_at = NOW()

       WHERE listing_id = $1
         AND $2::numeric > 0
         AND reserved_quantity >= $2::numeric

       RETURNING listing_id`,
      [listingId, quantity]
    );

    return result.rows.length > 0;
  },

  // Move reserved food into collected quantity.
  async collectListingQuantity(
    client: PoolClient,
    listingId: number,
    quantity: number
  ): Promise<boolean> {
    const result = await client.query<ListingQuantityUpdateRow>(
      `UPDATE food_listings

       SET
         reserved_quantity =
           reserved_quantity - $2::numeric,

         collected_quantity =
           collected_quantity + $2::numeric,

         listing_status = CASE
           WHEN collected_quantity + $2::numeric = total_quantity
             THEN 'completed'

           WHEN listing_status IN ('available', 'fully_reserved')
             THEN CASE
               WHEN total_quantity
                    - reserved_quantity
                    - collected_quantity = $2::numeric
                 THEN 'fully_reserved'
               ELSE 'available'
             END
           ELSE listing_status
         END,

         updated_at = NOW()

       WHERE listing_id = $1
         AND $2::numeric > 0
         AND reserved_quantity >= $2::numeric
         AND collected_quantity + $2::numeric <= total_quantity

       RETURNING listing_id`,
      [listingId, quantity]
    );

    return result.rows.length > 0;
  },

  // Record a reservation, release, collection or adjustment.
  async createTransaction(
    client: PoolClient,
    input: CreateQuantityTransactionInput
  ): Promise<QuantityTransactionRow> {
    if (
      !Number.isFinite(input.quantity) ||
      input.quantity === 0
    ) {
      throw new Error("Invalid quantity transaction amount.");
    }

    if (
      input.transactionType !== "adjustment" &&
      input.quantity <= 0
    ) {
      throw new Error(
        "Quantity must be greater than zero for this transaction."
      );
    }

    const hasMoreThanTwoDecimals =
      Math.abs(input.quantity * 100 - Math.round(input.quantity * 100)) >
      1e-8;

    if (hasMoreThanTwoDecimals) {
      throw new Error(
        "Transaction quantity can have at most 2 decimal places."
      );
    }

    const result = await client.query<QuantityTransactionRow>(
      `INSERT INTO listing_quantity_transactions (
         listing_id,
         request_id,
         transaction_type,
         quantity,
         performed_by_user_id,
         notes
       )

       VALUES ($1, $2, $3, $4, $5, $6)

       RETURNING
         transaction_id,
         listing_id,
         request_id,
         transaction_type,
         quantity,
         performed_by_user_id,
         notes,
         created_at`,
      [
        input.listingId,
        input.requestId,
        input.transactionType,
        input.quantity,
        input.performedByUserId,
        input.notes?.trim() || null,
      ]
    );

    const createdTransaction = result.rows[0];

    if (!createdTransaction) {
      throw new Error("Failed to record quantity transaction.");
    }

    return createdTransaction;
  },

  // Change a pending request to approved.
  async approvePendingRequest(
    client: PoolClient,
    requestId: number,
    businessId: number,
    reviewedByUserId: number
  ): Promise<boolean> {
    const result = await client.query(
      `UPDATE donation_requests dr

       SET
         request_status = 'approved',
         reviewed_by_user_id = $3,
         reviewed_at = NOW(),
         updated_at = NOW()

       FROM food_listings fl

       WHERE dr.request_id = $1
         AND fl.listing_id = dr.listing_id
         AND fl.business_id = $2
         AND dr.request_status = 'pending'

       RETURNING dr.request_id`,
      [requestId, businessId, reviewedByUserId]
    );

    return (result.rowCount ?? 0) > 0;
  },

  // Change an approved request to cancelled or not_collected.
  // Verify ownership through the receiving organization.
  async releaseApprovedRequest(
    client: PoolClient,
    requestId: number,
    receivingOrganizationId: number,
    targetStatus: "cancelled" | "not_collected"
  ): Promise<boolean> {
    const result = await client.query(
      `UPDATE donation_requests

       SET
         request_status = $3,
         updated_at = NOW()

       WHERE request_id = $1
         AND receiving_organization_id = $2
         AND request_status = 'approved'

       RETURNING request_id`,
      [requestId, receivingOrganizationId, targetStatus]
    );

    return (result.rowCount ?? 0) > 0;
  },

  // Mark an approved request as collected.
  async markRequestCollected(
    client: PoolClient,
    requestId: number,
    businessId: number
  ): Promise<boolean> {
    const result = await client.query(
      `UPDATE donation_requests dr

       SET
         request_status = 'collected',
         updated_at = NOW()

       FROM food_listings fl

       WHERE dr.request_id = $1
         AND fl.listing_id = dr.listing_id
         AND fl.business_id = $2
         AND dr.request_status = 'approved'

       RETURNING dr.request_id`,
      [requestId, businessId]
    );

    return (result.rowCount ?? 0) > 0;
  },

  // Retrieve quantity transaction history for a request.
  async listByRequestId(
    requestId: number
  ): Promise<QuantityTransactionRow[]> {
    const result = await query<QuantityTransactionRow>(
      `SELECT
         transaction_id,
         listing_id,
         request_id,
         transaction_type,
         quantity,
         performed_by_user_id,
         notes,
         created_at

       FROM listing_quantity_transactions

       WHERE request_id = $1

       ORDER BY created_at ASC, transaction_id ASC`,
      [requestId]
    );

    return result.rows;
  },
};
