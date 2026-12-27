import type { PoolClient } from "pg";
import type {
  CollectionConfirmationRow,
  ConfirmationRequestContextRow,
  ConfirmationType,
} from "./confirmations.types";

export const confirmationsRepository = {
  async expireListingPastDeadline(
    client: PoolClient,
    listingId: number
  ): Promise<boolean> {
    const res = await client.query(
      `UPDATE food_listings
       SET listing_status = 'expired',
           updated_at = NOW()
       WHERE listing_id = $1
         AND listing_status IN ('available', 'fully_reserved')
         AND collection_deadline <= NOW()
         AND collected_quantity < total_quantity
       RETURNING listing_id`,
      [listingId]
    );
    return (res.rowCount ?? 0) > 0;
  },

  async lockRequestContext(
    client: PoolClient,
    requestId: number
  ): Promise<ConfirmationRequestContextRow | null> {
    const res = await client.query<ConfirmationRequestContextRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.request_status,
         (fl.collection_deadline <= NOW()) AS collection_deadline_passed,
         b.business_id,
         b.user_id AS business_user_id,
         ro.receiving_organization_id,
         ro.user_id AS organization_user_id
       FROM donation_requests dr
       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id
       JOIN businesses b
         ON b.business_id = fl.business_id
       JOIN receiving_organizations ro
         ON ro.receiving_organization_id = dr.receiving_organization_id
       WHERE dr.request_id = $1
       FOR UPDATE OF dr, fl`,
      [requestId]
    );
    return res.rows[0] ?? null;
  },

  async lockSchedule(
    client: PoolClient,
    requestId: number
  ): Promise<{ schedule_id: number; schedule_status: string } | null> {
    const res = await client.query<{
      schedule_id: number;
      schedule_status: string;
    }>(
      `SELECT schedule_id, schedule_status
       FROM pickup_schedules
       WHERE request_id = $1
       FOR UPDATE`,
      [requestId]
    );
    return res.rows[0] ?? null;
  },

  async listByRequest(
    client: PoolClient,
    requestId: number
  ): Promise<CollectionConfirmationRow[]> {
    const res = await client.query<CollectionConfirmationRow>(
      `SELECT
         confirmation_id,
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note,
         confirmed_at
       FROM collection_confirmations
       WHERE request_id = $1`,
      [requestId]
    );
    return res.rows;
  },

  async insertConfirmation(
    client: PoolClient,
    input: {
      requestId: number;
      confirmationType: ConfirmationType;
      confirmedByUserId: number;
      note?: string;
    }
  ): Promise<CollectionConfirmationRow | null> {
    const res = await client.query<CollectionConfirmationRow>(
      `INSERT INTO collection_confirmations (
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note
       )
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (request_id, confirmation_type) DO NOTHING
       RETURNING
         confirmation_id,
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note,
         confirmed_at`,
      [
        input.requestId,
        input.confirmationType,
        input.confirmedByUserId,
        input.note?.trim() || null,
      ]
    );
    return res.rows[0] ?? null;
  },

  async completeSchedule(
    client: PoolClient,
    scheduleId: number
  ): Promise<boolean> {
    const res = await client.query(
      `UPDATE pickup_schedules
       SET schedule_status = 'completed',
           updated_at = NOW()
       WHERE schedule_id = $1
         AND schedule_status = 'scheduled'
       RETURNING schedule_id`,
      [scheduleId]
    );
    return (res.rowCount ?? 0) > 0;
  },

  async markScheduleMissed(
    client: PoolClient,
    scheduleId: number
  ): Promise<boolean> {
    const res = await client.query(
      `UPDATE pickup_schedules
       SET schedule_status = 'missed',
           updated_at = NOW()
       WHERE schedule_id = $1
         AND schedule_status = 'scheduled'
       RETURNING schedule_id`,
      [scheduleId]
    );
    return (res.rowCount ?? 0) > 0;
  },
};
