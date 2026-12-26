import { query } from "../../config/database";
import type {
  ConversationContextRow,
  ConversationSummaryRow,
  MessageRow,
} from "./messages.types";

const CONVERSATION_JOINS = `
  FROM donation_requests dr
  JOIN food_listings fl
    ON fl.listing_id = dr.listing_id
  JOIN measurement_units mu
    ON mu.unit_id = fl.unit_id
  JOIN businesses b
    ON b.business_id = fl.business_id
  JOIN users bu
    ON bu.user_id = b.user_id
  JOIN receiving_organizations ro
    ON ro.receiving_organization_id = dr.receiving_organization_id
  JOIN users rou
    ON rou.user_id = ro.user_id
`;

export const messagesRepository = {
  /**
   * Resolves a donation request as a conversation thread, including both
   * participants and aggregate message metadata. No separate conversations
   * table is used.
   */
  async findConversationByRequestId(
    requestId: number
  ): Promise<ConversationContextRow | null> {
    const result = await query<ConversationContextRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         fl.food_name,
         dr.requested_quantity,
         mu.unit_symbol,
         dr.request_status,
         fl.listing_status,
         dr.submitted_at,
         dr.updated_at,

         b.business_id,
         b.user_id AS business_user_id,
         b.business_name,
         bu.full_name AS business_contact_name,

         ro.receiving_organization_id,
         ro.user_id AS organization_user_id,
         ro.organization_name,
         rou.full_name AS organization_contact_name,

         COALESCE(stats.message_count, 0) AS message_count,
         stats.last_message_at
       ${CONVERSATION_JOINS}
       LEFT JOIN (
         SELECT
           request_id,
           COUNT(*)::int AS message_count,
           MAX(sent_at) AS last_message_at
         FROM messages
         WHERE is_deleted = FALSE
         GROUP BY request_id
       ) stats
         ON stats.request_id = dr.request_id
       WHERE dr.request_id = $1
       LIMIT 1`,
      [requestId]
    );

    return result.rows[0] ?? null;
  },

  /**
   * Lists all donation-request conversations in which the given user is a
   * participant (either the listing's owning business or the requesting
   * receiving organization).
   */
  async listConversationsForUser(
    userId: number
  ): Promise<ConversationSummaryRow[]> {
    const result = await query<ConversationSummaryRow>(
      `SELECT
         dr.request_id,
         dr.listing_id,
         fl.food_name,
         dr.requested_quantity,
         mu.unit_symbol,
         dr.request_status,
         fl.listing_status,
         dr.submitted_at,
         dr.updated_at,

         b.business_id,
         b.user_id AS business_user_id,
         b.business_name,
         bu.full_name AS business_contact_name,

         ro.receiving_organization_id,
         ro.user_id AS organization_user_id,
         ro.organization_name,
         rou.full_name AS organization_contact_name,

         COALESCE(stats.message_count, 0) AS message_count,
         stats.last_message_at,

         last_msg.message_id AS last_message_id,
         last_msg.sender_user_id AS last_message_sender_user_id,
         last_msg.message_content AS last_message_content,
         COALESCE(unread.unread_message_count, 0)::int
           AS unread_message_count
       ${CONVERSATION_JOINS}
       LEFT JOIN (
         SELECT
           request_id,
           COUNT(*)::int AS message_count,
           MAX(sent_at) AS last_message_at
         FROM messages
         WHERE is_deleted = FALSE
         GROUP BY request_id
       ) stats
         ON stats.request_id = dr.request_id
       LEFT JOIN conversation_read_cursors read_cursor
         ON read_cursor.request_id = dr.request_id
        AND read_cursor.user_id = $1
       LEFT JOIN LATERAL (
         SELECT COUNT(*)::int AS unread_message_count
         FROM messages unread_message
         WHERE unread_message.request_id = dr.request_id
           AND unread_message.receiver_user_id = $1
           AND unread_message.is_deleted = FALSE
           AND unread_message.message_id >
             COALESCE(read_cursor.last_read_message_id, 0)
       ) unread
         ON TRUE
       LEFT JOIN LATERAL (
         SELECT
           m.message_id,
           m.sender_user_id,
           m.message_content
         FROM messages m
         WHERE m.request_id = dr.request_id
           AND m.is_deleted = FALSE
         ORDER BY m.sent_at DESC, m.message_id DESC
         LIMIT 1
       ) last_msg
         ON TRUE
       WHERE b.user_id = $1 OR ro.user_id = $1
       ORDER BY
         COALESCE(stats.last_message_at, dr.updated_at, dr.submitted_at) DESC,
         dr.request_id DESC`,
      [userId]
    );

    return result.rows;
  },

  /**
   * Inserts a new message into a donation-request conversation.
   * Receiver is always derived server-side from the donation request's other participant.
   */
  async createMessage(input: {
    requestId: number;
    senderUserId: number;
    receiverUserId: number;
    messageContent: string;
  }): Promise<MessageRow> {
    const result = await query<MessageRow>(
      `INSERT INTO messages (
         request_id,
         sender_user_id,
         receiver_user_id,
         message_content
       )
       VALUES ($1, $2, $3, $4)
       RETURNING
         message_id,
         request_id,
         sender_user_id,
         receiver_user_id,
         message_content,
         sent_at,
         is_deleted`,
      [
        input.requestId,
        input.senderUserId,
        input.receiverUserId,
        input.messageContent,
      ]
    );

    const created = result.rows[0];
    if (!created) {
      throw new Error("Failed to send message.");
    }

    return created;
  },

  /**
   * Retrieves all non-deleted messages for a donation request in chronological order.
   */
  async listMessagesByRequestId(requestId: number): Promise<MessageRow[]> {
    const result = await query<MessageRow>(
      `SELECT
         message_id,
         request_id,
         sender_user_id,
         receiver_user_id,
         message_content,
         sent_at,
         is_deleted
       FROM messages
       WHERE request_id = $1
         AND is_deleted = FALSE
       ORDER BY sent_at ASC, message_id ASC`,
      [requestId]
    );

    return result.rows;
  },

  async markConversationRead(
    requestId: number,
    userId: number,
    lastReadMessageId: number
  ): Promise<void> {
    await query(
      `INSERT INTO conversation_read_cursors (
         request_id,
         user_id,
         last_read_message_id
       )
       VALUES ($1, $2, $3)
       ON CONFLICT (request_id, user_id)
       DO UPDATE SET
         last_read_message_id = GREATEST(
           conversation_read_cursors.last_read_message_id,
           EXCLUDED.last_read_message_id
         ),
         updated_at = NOW()`,
      [requestId, userId, lastReadMessageId]
    );
  },
};
