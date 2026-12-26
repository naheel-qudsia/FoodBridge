import { query, withTransaction } from "../../config/database";
import type {
  PickupRequestContextRow,
  PickupScheduleInput,
  PickupScheduleRow,
  UnscheduledCollectionExceptionRow,
} from "./pickups.types";

const SCHEDULE_SELECT = `
  SELECT
    ps.schedule_id,
    ps.request_id,
    ps.pickup_date,
    ps.pickup_start_time,
    ps.pickup_end_time,
    ps.pickup_address,
    ps.schedule_status,
    ps.created_by_user_id,
    ps.notes,
    ps.created_at,
    ps.updated_at,

    dr.listing_id,
    fl.food_name,
    dr.requested_quantity,
    mu.unit_symbol,
    dr.request_status,
    fl.collection_deadline,

    b.business_id,
    b.user_id AS business_user_id,
    b.business_name,

    ro.receiving_organization_id,
    ro.user_id AS organization_user_id,
    ro.organization_name,

    handover.confirmed_by_user_id AS handover_confirmed_by_user_id,
    handover.confirmed_at AS handover_confirmed_at,
    receipt.confirmed_by_user_id AS receipt_confirmed_by_user_id,
    receipt.confirmed_at AS receipt_confirmed_at,

    collection_exception.quantity AS exception_quantity,
    collection_exception.performed_by_user_id AS exception_reported_by_user_id,
    collection_exception.reporter_name AS exception_reported_by_name,
    collection_exception.notes AS exception_notes,
    collection_exception.created_at AS exception_reported_at
  FROM pickup_schedules ps
  JOIN donation_requests dr
    ON dr.request_id = ps.request_id
  JOIN food_listings fl
    ON fl.listing_id = dr.listing_id
  JOIN measurement_units mu
    ON mu.unit_id = fl.unit_id
  JOIN businesses b
    ON b.business_id = fl.business_id
  JOIN receiving_organizations ro
    ON ro.receiving_organization_id = dr.receiving_organization_id
  LEFT JOIN collection_confirmations handover
    ON handover.request_id = dr.request_id
   AND handover.confirmation_type = 'business_handover'
  LEFT JOIN collection_confirmations receipt
    ON receipt.request_id = dr.request_id
   AND receipt.confirmation_type = 'recipient_receipt'
  LEFT JOIN LATERAL (
    SELECT
      lqt.quantity,
      lqt.performed_by_user_id,
      u.full_name AS reporter_name,
      lqt.notes,
      lqt.created_at
    FROM listing_quantity_transactions lqt
    LEFT JOIN users u
      ON u.user_id = lqt.performed_by_user_id
    WHERE lqt.request_id = dr.request_id
      AND lqt.transaction_type = 'release'
    ORDER BY lqt.created_at DESC, lqt.transaction_id DESC
    LIMIT 1
  ) collection_exception ON TRUE
`;

export const pickupsRepository = {
  async findRequestContext(
    requestId: number
  ): Promise<PickupRequestContextRow | null> {
    const res = await query<PickupRequestContextRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.request_status,
         fl.food_name,
         dr.requested_quantity,
         mu.unit_symbol,
         fl.collection_deadline,
         fl.pickup_address AS listing_pickup_address,
         b.business_id,
         b.user_id AS business_user_id,
         b.business_name,
         ro.receiving_organization_id,
         ro.user_id AS organization_user_id,
         ro.organization_name
       FROM donation_requests dr
       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id
       JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id
       JOIN businesses b
         ON b.business_id = fl.business_id
       JOIN receiving_organizations ro
         ON ro.receiving_organization_id = dr.receiving_organization_id
       WHERE dr.request_id = $1
       LIMIT 1`,
      [requestId]
    );
    return res.rows[0] ?? null;
  },

  async findByScheduleId(scheduleId: number): Promise<PickupScheduleRow | null> {
    const res = await query<PickupScheduleRow>(
      `${SCHEDULE_SELECT}
       WHERE ps.schedule_id = $1
       LIMIT 1`,
      [scheduleId]
    );
    return res.rows[0] ?? null;
  },

  async findByRequestId(requestId: number): Promise<PickupScheduleRow | null> {
    const res = await query<PickupScheduleRow>(
      `${SCHEDULE_SELECT}
       WHERE ps.request_id = $1
       LIMIT 1`,
      [requestId]
    );
    return res.rows[0] ?? null;
  },

  async listForUser(userId: number): Promise<PickupScheduleRow[]> {
    const res = await query<PickupScheduleRow>(
      `${SCHEDULE_SELECT}
       WHERE b.user_id = $1 OR ro.user_id = $1
       ORDER BY ps.pickup_date ASC, ps.pickup_start_time ASC, ps.schedule_id DESC`,
      [userId]
    );
    return res.rows;
  },

  async listUnscheduledNotCollectedForUser(
    userId: number
  ): Promise<UnscheduledCollectionExceptionRow[]> {
    const res = await query<UnscheduledCollectionExceptionRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         fl.food_name,
         dr.requested_quantity,
         mu.unit_symbol,
         fl.collection_deadline,
         b.business_name,
         ro.organization_name,
         collection_exception.quantity AS exception_quantity,
         collection_exception.performed_by_user_id
           AS exception_reported_by_user_id,
         collection_exception.reporter_name
           AS exception_reported_by_name,
         collection_exception.notes AS exception_notes,
         collection_exception.created_at AS exception_reported_at
       FROM donation_requests dr
       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id
       JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id
       JOIN businesses b
         ON b.business_id = fl.business_id
       JOIN receiving_organizations ro
         ON ro.receiving_organization_id =
           dr.receiving_organization_id
       LEFT JOIN pickup_schedules ps
         ON ps.request_id = dr.request_id
       JOIN LATERAL (
         SELECT
           lqt.quantity,
           lqt.performed_by_user_id,
           u.full_name AS reporter_name,
           lqt.notes,
           lqt.created_at
         FROM listing_quantity_transactions lqt
         LEFT JOIN users u
           ON u.user_id = lqt.performed_by_user_id
         WHERE lqt.request_id = dr.request_id
           AND lqt.transaction_type = 'release'
         ORDER BY lqt.created_at DESC, lqt.transaction_id DESC
         LIMIT 1
       ) collection_exception ON TRUE
       WHERE dr.request_status = 'not_collected'
         AND ps.schedule_id IS NULL
         AND (b.user_id = $1 OR ro.user_id = $1)
       ORDER BY collection_exception.created_at DESC, dr.request_id DESC`,
      [userId]
    );
    return res.rows;
  },

  async listApprovedWithoutScheduleForBusiness(
    userId: number
  ): Promise<PickupRequestContextRow[]> {
    const res = await query<PickupRequestContextRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.request_status,
         fl.food_name,
         dr.requested_quantity,
         mu.unit_symbol,
         fl.collection_deadline,
         fl.pickup_address AS listing_pickup_address,
         b.business_id,
         b.user_id AS business_user_id,
         b.business_name,
         ro.receiving_organization_id,
         ro.user_id AS organization_user_id,
         ro.organization_name
       FROM donation_requests dr
       JOIN food_listings fl
         ON fl.listing_id = dr.listing_id
       JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id
       JOIN businesses b
         ON b.business_id = fl.business_id
       JOIN receiving_organizations ro
         ON ro.receiving_organization_id = dr.receiving_organization_id
       LEFT JOIN pickup_schedules ps
         ON ps.request_id = dr.request_id
       WHERE b.user_id = $1
         AND dr.request_status = 'approved'
         AND fl.collection_deadline > NOW()
         AND ps.schedule_id IS NULL
       ORDER BY fl.collection_deadline ASC, dr.request_id DESC`,
      [userId]
    );
    return res.rows;
  },

  async create(
    requestId: number,
    createdByUserId: number,
    input: PickupScheduleInput
  ): Promise<PickupScheduleRow | null> {
    const scheduleId = await withTransaction(async (client) => {
      const request = await client.query<{ request_id: number }>(
        `SELECT dr.request_id
         FROM donation_requests dr
         JOIN food_listings fl
           ON fl.listing_id = dr.listing_id
         WHERE dr.request_id = $1
           AND dr.request_status = 'approved'
           AND fl.collection_deadline > NOW()
         FOR UPDATE OF dr, fl`,
        [requestId]
      );
      if (!request.rows[0]) return null;

      const result = await client.query<{ schedule_id: number }>(
        `INSERT INTO pickup_schedules (
           request_id,
           pickup_date,
           pickup_start_time,
           pickup_end_time,
           pickup_address,
           schedule_status,
           created_by_user_id,
           notes
         )
         VALUES ($1, $2, $3, $4, $5, 'scheduled', $6, $7)
         RETURNING schedule_id`,
        [
          requestId,
          input.pickupDate,
          input.pickupStartTime,
          input.pickupEndTime,
          input.pickupAddress,
          createdByUserId,
          input.notes?.trim() || null,
        ]
      );
      return result.rows[0]?.schedule_id ?? null;
    });

    if (scheduleId === null) return null;

    const created = await this.findByScheduleId(scheduleId);
    if (!created) {
      throw new Error("Failed to read created pickup schedule.");
    }
    return created;
  },

  async update(
    scheduleId: number,
    input: PickupScheduleInput
  ): Promise<PickupScheduleRow | null> {
    const res = await query<{ schedule_id: number }>(
      `UPDATE pickup_schedules
       SET pickup_date = $2,
           pickup_start_time = $3,
           pickup_end_time = $4,
           pickup_address = $5,
           notes = $6,
           updated_at = now()
       WHERE schedule_id = $1
       RETURNING schedule_id`,
      [
        scheduleId,
        input.pickupDate,
        input.pickupStartTime,
        input.pickupEndTime,
        input.pickupAddress,
        input.notes?.trim() || null,
      ]
    );

    if (!res.rows[0]) return null;
    return this.findByScheduleId(res.rows[0].schedule_id);
  },
};

