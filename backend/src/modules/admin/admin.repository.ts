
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

export interface AdminListingRow extends QueryResultRow {
  listing_id: number;
  business_id: number;
  business_name: string;
  business_contact_name: string;
  business_email: string;
  business_phone: string | null;
  business_city: string | null;
  food_name: string;
  category_name: string;
  description: string | null;
  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  unit_symbol: string;
  food_condition: string | null;
  collection_deadline: string | Date;
  pickup_address: string;
  pickup_instructions: string | null;
  storage_information: string | null;
  allergen_information: string | null;
  expiry_date: string | Date | null;
  listing_status:
    | "available"
    | "fully_reserved"
    | "completed"
    | "closed"
    | "expired";
  created_at: string | Date;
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
  // ==========================================
  // ACCOUNT MANAGEMENT
  // ==========================================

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
    // Update only the account status.
    // All listings, requests, messages, and history remain untouched.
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

    // Return the updated account with its profile information.
    const accountResult = await query<AdminAccountRow>(
      `${ACCOUNT_SELECT}
       AND u.user_id = $1
       LIMIT 1`,
      [accountId]
    );

    return accountResult.rows[0] ?? null;
  },

  // ==========================================
  // FOOD LISTING MONITOR
  // ==========================================

  async listAllListings(): Promise<AdminListingRow[]> {
    const result = await query<AdminListingRow>(
      `SELECT
         fl.listing_id,
         fl.business_id,

         b.business_name,
         u.full_name AS business_contact_name,
         u.email AS business_email,
         b.contact_phone AS business_phone,
         b.city AS business_city,

         fl.food_name,
         fc.category_name,
         fl.description,

         fl.total_quantity,
         fl.reserved_quantity,
         fl.collected_quantity,
         mu.unit_symbol,

         fl.food_condition,
         fl.collection_deadline,
         fl.pickup_address,
         fl.pickup_instructions,
         fl.storage_information,
         fl.allergen_information,
         fl.expiry_date,

         fl.listing_status,
         fl.created_at

       FROM food_listings fl

       INNER JOIN businesses b
         ON b.business_id = fl.business_id

       INNER JOIN users u
         ON u.user_id = b.user_id

       INNER JOIN food_categories fc
         ON fc.category_id = fl.category_id

       INNER JOIN measurement_units mu
         ON mu.unit_id = fl.unit_id

       ORDER BY fl.created_at DESC`
    );

    return result.rows;
  },

  // ==========================================
  // FOOD LISTING MODERATION
  // ==========================================

  async removeListing(listingId: number): Promise<boolean> {
    // Soft removal: close the listing instead of deleting it.
    // Existing donation requests and transaction history are preserved.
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

  // ==========================================
  // READ-ONLY MESSAGE MONITORING
  // ==========================================

  async listAllMessagesReadOnly() {
    const result = await query(
      `SELECT
         m.message_id,
         m.request_id,
         m.sender_user_id AS sender_id,
         sender.full_name AS sender_name,
         sender.role AS sender_role,
         m.receiver_user_id AS receiver_id,
         receiver.full_name AS receiver_name,
         receiver.role AS receiver_role,
         m.message_content AS body,
         m.sent_at AS created_at,
         m.is_deleted

       FROM messages m

       INNER JOIN users sender
         ON sender.user_id = m.sender_user_id

       INNER JOIN users receiver
         ON receiver.user_id = m.receiver_user_id

       ORDER BY m.sent_at DESC`
    );

    return result.rows;
  },
};
