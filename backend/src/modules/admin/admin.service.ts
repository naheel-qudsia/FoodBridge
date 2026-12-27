
import type { AccountStatus } from "../../types/common.types";
import { ApiError } from "../../utils/api-error";

import { adminRepository } from "./admin.repository";

import type {
  AdminAccountRow,
  AdminListingRow,
} from "./admin.repository";

interface AdminAccountFilters {
  role?: string;
  status?: string;
  search?: string;
}

interface AdminListingFilters {
  status?: string;
  search?: string;
}

const LISTING_STATUSES = [
  "available",
  "fully_reserved",
  "completed",
  "closed",
  "expired",
] as const;

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function formatNullableTimestamp(
  value: string | Date | null
): string | null {
  return value ? formatTimestamp(value) : null;
}

function formatDateOnly(value: string | Date | null): string | null {
  if (!value) return null;

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return value.slice(0, 10);
}

// ==========================================
// ACCOUNT RESPONSE MAPPING
// ==========================================

function mapAccount(row: AdminAccountRow) {
  return {
    userId: row.id,
    fullName: row.full_name,
    email: row.email,

    role: row.role as "business" | "receiving_organization",
    accountStatus: row.account_status,
    profileCompleted: row.profile_completed,

    accountName: row.profile_name,
    accountType: row.profile_type,

    contactPhone: row.phone,
    contactEmail: row.contact_email,

    address: row.address,
    city: row.city,
    country: row.country,

    websiteUrl: row.website_url,
    description: row.profile_description,

    createdAt: formatNullableTimestamp(row.created_at),
    lastLoginAt: formatNullableTimestamp(row.last_login_at),
  };
}

// ==========================================
// FOOD LISTING RESPONSE MAPPING
// ==========================================

function mapListing(row: AdminListingRow) {
  const totalQuantity = Number(row.total_quantity);
  const reservedQuantity = Number(row.reserved_quantity);
  const collectedQuantity = Number(row.collected_quantity);

  const availableQuantity = Math.max(
    0,
    Number(
      (
        totalQuantity -
        reservedQuantity -
        collectedQuantity
      ).toFixed(2)
    )
  );

  return {
    id: row.listing_id,
    listingId: row.listing_id,
    businessId: row.business_id,

    businessName: row.business_name,
    businessContactName: row.business_contact_name,
    businessEmail: row.business_email,
    businessPhone: row.business_phone,
    businessCity: row.business_city,

    foodName: row.food_name,
    category: row.category_name,
    description: row.description ?? "",

    totalQuantity,
    reservedQuantity,
    collectedQuantity,
    availableQuantity,
    unit: row.unit_symbol,

    condition: row.food_condition ?? "",
    collectionDeadline: formatTimestamp(row.collection_deadline),
    pickupAddress: row.pickup_address,
    pickupInstructions: row.pickup_instructions ?? "",
    storageInfo: row.storage_information ?? "",
    allergenInfo: row.allergen_information ?? "",
    expiryDate: formatDateOnly(row.expiry_date) ?? "",

    status: row.listing_status,
    createdAt: formatTimestamp(row.created_at),
  };
}

// ==========================================
// ADMIN SERVICE
// ==========================================

export const adminService = {
  // ==========================================
  // ADMIN DASHBOARD SUMMARY
  // ==========================================

  async getDashboardSummary() {
    const result = await adminRepository.getDashboardSummary();

    const summary = result.summary;

    return {
      summary: {
        accounts: {
          total: Number(summary.total_accounts),
          businesses: Number(summary.business_accounts),
          organizations: Number(summary.organization_accounts),
          active: Number(summary.active_accounts),
          deactivated: Number(summary.deactivated_accounts),
          pending: Number(summary.pending_accounts),
        },

        listings: {
          total: Number(summary.total_listings),
          available: Number(summary.available_listings),
          fullyReserved: Number(summary.fully_reserved_listings),
          completed: Number(summary.completed_listings),
          closed: Number(summary.closed_listings),
          expired: Number(summary.expired_listings),
        },

        requests: {
          total: Number(summary.total_requests),
          pending: Number(summary.pending_requests),
          approved: Number(summary.approved_requests),
          rejected: Number(summary.rejected_requests),
          cancelled: Number(summary.cancelled_requests),
          collected: Number(summary.collected_requests),
          notCollected: Number(summary.not_collected_requests),
        },

        pickups: {
          total: Number(summary.total_pickups),
          scheduled: Number(summary.scheduled_pickups),
          completed: Number(summary.completed_pickups),
          cancelled: Number(summary.cancelled_pickups),
          missed: Number(summary.missed_pickups),
        },

        messages: {
          total: Number(summary.total_messages),
        },
      },

      recentActivity: result.recentActivity.map((activity) => ({
        id: activity.id,
        type: activity.type,
        description: activity.description,
        createdAt: formatTimestamp(activity.created_at),
      })),
    };
  },

  // ==========================================
  // ACCOUNT MANAGEMENT
  // ==========================================

  async listAccounts(filters: AdminAccountFilters = {}) {
    const rows = await adminRepository.listAccounts();

    const search = filters.search?.trim().toLowerCase();

    const filteredRows = rows.filter((row) => {
      const matchesRole =
        !filters.role || row.role === filters.role;

      const matchesStatus =
        !filters.status ||
        row.account_status === filters.status;

      const searchableValues = [
        row.full_name,
        row.email,
        row.profile_name,
        row.profile_type,
      ];

      const matchesSearch =
        !search ||
        searchableValues.some((value) =>
          value?.toLowerCase().includes(search)
        );

      return matchesRole && matchesStatus && matchesSearch;
    });

    return filteredRows.map(mapAccount);
  },

  async getAccountById(accountId: number) {
    if (!Number.isInteger(accountId) || accountId <= 0) {
      throw new ApiError(400, "Invalid account ID.");
    }

    const rows = await adminRepository.listAccounts();

    const account = rows.find((row) => row.id === accountId);

    if (!account) {
      throw new ApiError(404, "Account not found.");
    }

    return mapAccount(account);
  },

  async updateAccountStatus(
    accountId: number,
    accountStatus: AccountStatus
  ) {
    if (!Number.isInteger(accountId) || accountId <= 0) {
      throw new ApiError(400, "Invalid account ID.");
    }

    if (
      !["pending", "active", "deactivated"].includes(accountStatus)
    ) {
      throw new ApiError(400, "Invalid account status.");
    }

    const updated = await adminRepository.updateAccountStatus(
      accountId,
      accountStatus
    );

    if (!updated) {
      throw new ApiError(
        404,
        "Business or receiving organization account not found."
      );
    }

    return mapAccount(updated);
  },

  // ==========================================
  // FOOD LISTING MONITOR
  // ==========================================

  async listAllListings(filters: AdminListingFilters = {}) {
    if (
      filters.status &&
      !LISTING_STATUSES.includes(
        filters.status as (typeof LISTING_STATUSES)[number]
      )
    ) {
      throw new ApiError(400, "Invalid listing status.");
    }

    const rows = await adminRepository.listAllListings();

    const search = filters.search?.trim().toLowerCase();

    const filteredRows = rows.filter((row) => {
      const matchesStatus =
        !filters.status ||
        row.listing_status === filters.status;

      const searchableValues = [
        row.food_name,
        row.business_name,
        row.business_contact_name,
        row.business_email,
        row.category_name,
        row.business_city,
        row.pickup_address,
      ];

      const matchesSearch =
        !search ||
        searchableValues.some((value) =>
          value?.toLowerCase().includes(search)
        );

      return matchesStatus && matchesSearch;
    });

    return filteredRows.map(mapListing);
  },

  // ==========================================
  // FOOD LISTING MODERATION
  // ==========================================

  async removeListing(listingId: number) {
    if (!Number.isInteger(listingId) || listingId <= 0) {
      throw new ApiError(400, "Invalid listing ID.");
    }

    const closed = await adminRepository.removeListing(listingId);

    if (!closed) {
      throw new ApiError(
        404,
        "Listing not found or cannot be closed."
      );
    }
  },

  // ==========================================
  // READ-ONLY MESSAGE MONITORING
  // ==========================================

  async listAllMessages() {
    const rows = await adminRepository.listAllMessagesReadOnly();

    return rows.map((message) => ({
      id: message.message_id,
      requestId: message.request_id,

      senderId: message.sender_id,
      senderName: message.sender_name,
      senderRole: message.sender_role,

      receiverId: message.receiver_id,
      receiverName: message.receiver_name,

      body: message.body,
      createdAt: formatTimestamp(message.created_at),
      isDeleted: message.is_deleted,
    }));
  },
};
