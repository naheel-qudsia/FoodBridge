
import { query } from "../../config/database";
import type { QueryResultRow } from "pg";
import type { AccountStatus, UserRole } from "../../types/common.types";

export interface AdminAccountRow extends QueryResultRow {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  profile_completed: boolean;
  status_reason: string | null;
  created_at: string | Date;
  last_login_at: string | Date | null;

  profile_name: string | null;
  profile_type: string | null;
  phone: string | null;
  contact_email: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  website_url: string | null;
  profile_description: string | null;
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

export interface AdminDashboardSummaryRow extends QueryResultRow {
  total_accounts: string | number;
  business_accounts: string | number;
  organization_accounts: string | number;
  active_accounts: string | number;
  deactivated_accounts: string | number;
  pending_accounts: string | number;

  total_listings: string | number;
  available_listings: string | number;
  fully_reserved_listings: string | number;
  completed_listings: string | number;
  closed_listings: string | number;
  expired_listings: string | number;

  total_requests: string | number;
  pending_requests: string | number;
  approved_requests: string | number;
  rejected_requests: string | number;
  cancelled_requests: string | number;
  collected_requests: string | number;
  not_collected_requests: string | number;

  total_pickups: string | number;
  scheduled_pickups: string | number;
  completed_pickups: string | number;
  cancelled_pickups: string | number;
  missed_pickups: string | number;

  total_messages: string | number;
}

export interface AdminRecentActivityRow extends QueryResultRow {
  id: string;
  type: string;
  description: string;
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
    u.profile_completed,
    NULL::text AS status_reason,
    u.created_at,
    u.last_login_at,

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
      b.contact_email,
      ro.contact_email
    ) AS contact_email,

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
    ) AS country,

    COALESCE(
      b.website_url,
      ro.website_url
    ) AS website_url,

    COALESCE(
      b.description,
      ro.description
    ) AS profile_description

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

  async getDashboardSummary() {
  const summaryResult = await query<AdminDashboardSummaryRow>(
    `SELECT
      (
        SELECT COUNT(*)
        FROM users
        WHERE role IN ('business', 'receiving_organization')
      ) AS total_accounts,

      (
        SELECT COUNT(*)
        FROM users
        WHERE role = 'business'
      ) AS business_accounts,

      (
        SELECT COUNT(*)
        FROM users
        WHERE role = 'receiving_organization'
      ) AS organization_accounts,

      (
        SELECT COUNT(*)
        FROM users
        WHERE role IN ('business', 'receiving_organization')
          AND account_status = 'active'
      ) AS active_accounts,

      (
        SELECT COUNT(*)
        FROM users
        WHERE role IN ('business', 'receiving_organization')
          AND account_status = 'deactivated'
      ) AS deactivated_accounts,

      (
        SELECT COUNT(*)
        FROM users
        WHERE role IN ('business', 'receiving_organization')
          AND account_status = 'pending'
      ) AS pending_accounts,

      (SELECT COUNT(*) FROM food_listings) AS total_listings,
      (SELECT COUNT(*) FROM food_listings WHERE listing_status = 'available') AS available_listings,
      (SELECT COUNT(*) FROM food_listings WHERE listing_status = 'fully_reserved') AS fully_reserved_listings,
      (SELECT COUNT(*) FROM food_listings WHERE listing_status = 'completed') AS completed_listings,
      (SELECT COUNT(*) FROM food_listings WHERE listing_status = 'closed') AS closed_listings,
      (SELECT COUNT(*) FROM food_listings WHERE listing_status = 'expired') AS expired_listings,

      (SELECT COUNT(*) FROM donation_requests) AS total_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'pending') AS pending_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'approved') AS approved_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'rejected') AS rejected_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'cancelled') AS cancelled_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'collected') AS collected_requests,
      (SELECT COUNT(*) FROM donation_requests WHERE request_status = 'not_collected') AS not_collected_requests,

      (SELECT COUNT(*) FROM pickup_schedules) AS total_pickups,
      (SELECT COUNT(*) FROM pickup_schedules WHERE schedule_status = 'scheduled') AS scheduled_pickups,
      (SELECT COUNT(*) FROM pickup_schedules WHERE schedule_status = 'completed') AS completed_pickups,
      (SELECT COUNT(*) FROM pickup_schedules WHERE schedule_status = 'cancelled') AS cancelled_pickups,
      (SELECT COUNT(*) FROM pickup_schedules WHERE schedule_status = 'missed') AS missed_pickups,

      (SELECT COUNT(*) FROM messages) AS total_messages`
  );

  const activityResult = await query<AdminRecentActivityRow>(
    `SELECT *
     FROM (
       SELECT
         'account-' || u.user_id AS id,
         'account_registered' AS type,
         u.full_name || ' registered as ' ||
           REPLACE(u.role, '_', ' ') AS description,
         u.created_at AS created_at
       FROM users u
       WHERE u.role IN ('business', 'receiving_organization')

       UNION ALL

       SELECT
         'listing-' || fl.listing_id AS id,
         'listing_created' AS type,
         fl.food_name || ' listed by ' ||
           b.business_name AS description,
         fl.created_at AS created_at
       FROM food_listings fl
       JOIN businesses b
         ON b.business_id = fl.business_id

       UNION ALL

       SELECT
         'request-' || dr.request_id AS id,
         'request_submitted' AS type,
         'Donation request #' || dr.request_id ||
           ' submitted' AS description,
         dr.submitted_at AS created_at
       FROM donation_requests dr

       UNION ALL

       SELECT
         'pickup-' || ps.schedule_id AS id,
         'pickup_scheduled' AS type,
         'Pickup scheduled for request #' ||
           ps.request_id AS description,
         ps.created_at AS created_at
       FROM pickup_schedules ps

       UNION ALL

       SELECT
         'message-' || m.message_id AS id,
         'message_sent' AS type,
         'Message sent for request #' ||
           m.request_id AS description,
         m.sent_at AS created_at
       FROM messages m

       UNION ALL

       SELECT
         'confirmation-' || cc.confirmation_id AS id,
         'collection_confirmed' AS type,
         'Collection confirmation for request #' ||
           cc.request_id AS description,
         cc.confirmed_at AS created_at
       FROM collection_confirmations cc
     ) AS activity
     ORDER BY created_at DESC
     LIMIT 10`
  );

  const summary = summaryResult.rows[0];

  if (!summary) {
    throw new Error("Could not retrieve dashboard statistics.");
  }

  return {
    summary,
    recentActivity: activityResult.rows,
  };
},
  async updateAccountStatus(
    accountId: number,
    accountStatus: AccountStatus,
    _reason?: string
  ): Promise<AdminAccountRow | null> {
    // Only the user account status changes.
    // Related listings, requests, messages, and history remain untouched.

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
         COALESCE(b.contact_email, u.email) AS business_email,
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
