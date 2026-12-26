import { query } from "../../config/database";
import type {
  CollectionConfirmationRow,
  ConfirmationRequestContextRow,
  ConfirmationType,
} from "./confirmations.types";

export const confirmationsRepository = {
  async findRequestContext(
    requestId: number
  ): Promise<ConfirmationRequestContextRow | null> {
    const res = await query<ConfirmationRequestContextRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         dr.request_status,
         dr.requested_quantity,
         ps.schedule_id,
         ps.schedule_status,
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
       LEFT JOIN pickup_schedules ps
         ON ps.request_id = dr.request_id
       WHERE dr.request_id = $1
       LIMIT 1`,
      [requestId]
    );
    return res.rows[0] ?? null;
  },

  async findByRequestAndType(
    requestId: number,
    confirmationType: ConfirmationType
  ): Promise<CollectionConfirmationRow | null> {
    const res = await query<CollectionConfirmationRow>(
      `SELECT
         confirmation_id,
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note,
         confirmed_at
       FROM collection_confirmations
       WHERE request_id = $1
         AND confirmation_type = $2
       LIMIT 1`,
      [requestId, confirmationType]
    );
    return res.rows[0] ?? null;
  },

  async insertConfirmation(input: {
    requestId: number;
    confirmationType: ConfirmationType;
    confirmedByUserId: number;
    note?: string;
  }): Promise<CollectionConfirmationRow | null> {
    const res = await query<CollectionConfirmationRow>(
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
};
