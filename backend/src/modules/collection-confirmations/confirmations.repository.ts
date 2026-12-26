
import type { PoolClient } from "pg";

import type {
  CollectionConfirmationRow,
  CreateCollectionConfirmationInput,
} from "./confirmations.types";

export const collectionConfirmationsRepository = {
  async findByRequestAndType(
    client: PoolClient,
    requestId: number,
    confirmationType: CreateCollectionConfirmationInput["confirmationType"]
  ): Promise<CollectionConfirmationRow | null> {
    const result = await client.query<CollectionConfirmationRow>(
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

    return result.rows[0] ?? null;
  },

  async create(
    client: PoolClient,
    input: CreateCollectionConfirmationInput
  ): Promise<CollectionConfirmationRow> {
    const result = await client.query<CollectionConfirmationRow>(
      `INSERT INTO collection_confirmations (
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note
       )
       VALUES ($1, $2, $3, $4)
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
        input.note ?? null,
      ]
    );

    return result.rows[0];
  },

  async listByRequestId(
    client: PoolClient,
    requestId: number
  ): Promise<CollectionConfirmationRow[]> {
    const result = await client.query<CollectionConfirmationRow>(
      `SELECT
         confirmation_id,
         request_id,
         confirmation_type,
         confirmed_by_user_id,
         note,
         confirmed_at
       FROM collection_confirmations
       WHERE request_id = $1
       ORDER BY confirmed_at ASC`,
      [requestId]
    );

    return result.rows;
  },
};
