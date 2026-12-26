import { query } from "../../config/database";
import type { QueryResultRow } from "pg";
import type { AccountStatus, UserRole } from "../../types/common.types";

export interface AdminAccountRow extends QueryResultRow {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  status_reason: string | null;
  created_at: string;
  profile_name: string | null;
  profile_type: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

interface UpdatedUserIdRow extends QueryResultRow {
  user_id: number;
}

const ACCOUNT_SELECT = `
  SELECT
    u.user_id AS id,
    u.full_name,
    u.email,
    u.role,
    u.account_status,
    NULL::text AS status_reason,
    u.created_at,
    COALESCE(
      b.business_name,
      ro.organization_name,
      u.full_name
    ) AS profile_name,
    COALESCE(
      b.business_type,
      ro.organization_type
    ) AS profile_type,
    COALESCE(
      b.contact_phone,
      ro.contact_phone
    ) AS phone,
    COALESCE(
      b.address,
      ro.address
    ) AS address,
    COALESCE(
      b.city,
      ro.city
    ) AS city,
    COALESCE(
      b.country,
      ro.country
    ) AS country
  FROM users u
  LEFT JOIN businesses b
    ON b.user_id = u.user_id
  LEFT JOIN receiving_organizations ro
    ON ro.user_id = u.user_id
  WHERE u.role IN ('business', 'receiving_organization')
`;

export const adminRepository = {
  async listAccounts(): Promise<AdminAccountRow[]> {
    const result = await query<AdminAccountRow>(
      `${ACCOUNT_SELECT}
       ORDER BY u.created_at DESC`
    );

    return result.rows;
  },

  async updateAccountStatus(
    accountId: number,
    accountStatus: AccountStatus,
    _reason?: string
  ): Promise<AdminAccountRow | null> {
    // Only the account status changes.
    // Listings, requests, messages, and history remain untouched.
    const updateResult = await query<UpdatedUserIdRow>(
      `UPDATE users
       SET account_status = $2,
           updated_at = NOW()
       WHERE user_id = $1
         AND role IN ('business', 'receiving_organization')
       RETURNING user_id`,
      [accountId, accountStatus]
    );

    if (!updateResult.rows[0]) {
      return null;
    }

    // Return the updated account with its Business/Organization profile.
    const accountResult = await query<AdminAccountRow>(
      `${ACCOUNT_SELECT}
       AND u.user_id = $1
       LIMIT 1`,
      [accountId]
    );

    return accountResult.rows[0] ?? null;
  },

  async removeListing(listingId: number): Promise<boolean> {
    // Soft removal: close the listing instead of deleting it.
    const result = await query(
      `UPDATE food_listings
       SET listing_status = 'closed',
           updated_at = NOW()
       WHERE listing_id = $1
         AND listing_status IN ('available', 'fully_reserved')`,
      [listingId]
    );

    return (result.rowCount ?? 0) > 0;
  },

  async listAllMessagesReadOnly() {
    const result = await query(
      `SELECT
         m.message_id AS id,
         m.request_id,
         m.sender_user_id AS sender_id,
         sender.full_name AS sender_name,
         sender.role AS sender_role,
         m.message_content AS body,
         m.sent_at AS created_at,
         m.is_deleted,
         receiver.full_name AS receiver_name
       FROM messages m
       JOIN users sender
         ON sender.user_id = m.sender_user_id
       JOIN users receiver
         ON receiver.user_id = m.receiver_user_id
       ORDER BY m.sent_at DESC`
    );

    return result.rows;
  },
};