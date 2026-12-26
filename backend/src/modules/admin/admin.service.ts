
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

function mapAccount(row: AdminAccountRow) {
  const accountName = row.profile_name ?? row.full_name;

  return {
    id: row.id,
    userId: row.id,
    fullName: row.full_name,
    accountName,
    email: row.email,
    role: row.role,
    accountStatus: row.account_status,
    statusReason: undefined,
    createdAt: row.created_at,

    profile: {
      name: accountName,
      type: row.profile_type ?? "other",
      phone: row.phone ?? "",
      address: row.address ?? "",
      city: row.city ?? "",
      country: row.country ?? "",
    },
  };
}

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function formatDateOnly(value: string | Date | null): string {
  if (!value) return "";

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return value.slice(0, 10);
}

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
    businessPhone: row.business_phone ?? "",
    businessCity: row.business_city ?? "",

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
    expiryDate: formatDateOnly(row.expiry_date),

    status: row.listing_status,
    createdAt: formatTimestamp(row.created_at),
  };
}

export const adminService = {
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
        !filters.status || row.listing_status === filters.status;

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
      createdAt: message.created_at,
      isDeleted: message.is_deleted,
    }));
  },
};
