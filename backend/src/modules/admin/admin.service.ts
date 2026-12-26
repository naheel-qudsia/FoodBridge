import type { AccountStatus } from "../../types/common.types";
import { ApiError } from "../../utils/api-error";
import { adminRepository } from "./admin.repository";
import type { AdminAccountRow } from "./admin.repository";

interface AdminAccountFilters {
  role?: string;
  status?: string;
  search?: string;
}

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

export const adminService = {
  async listAccounts(filters: AdminAccountFilters = {}) {
    const rows = await adminRepository.listAccounts();

    const search = filters.search?.trim().toLowerCase();

    const filteredRows = rows.filter((row) => {
      const matchesRole =
        !filters.role || row.role === filters.role;

      const matchesStatus =
        !filters.status || row.account_status === filters.status;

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

    if (!["pending", "active", "deactivated"].includes(accountStatus)) {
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

  async listAllMessages() {
    const rows = await adminRepository.listAllMessagesReadOnly();

    return rows.map((message) => ({
      id: message.message_id,
      requestId: message.request_id,
      senderId: message.sender_id,
      senderName: message.sender_name,
      senderRole: message.sender_role,
      receiverName: message.receiver_name,
      body: message.body,
      createdAt: message.created_at,
      isDeleted: message.is_deleted,
    }));
  },
};