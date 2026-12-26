
import { apiRequest } from "../../../lib/api/client";
import type {
  AdminAccount,
  AdminAccountFilters,
  UpdateAdminAccountStatusPayload,
  AdminListing,
  AdminListingFilters,
  AdminMonitoredMessage,
  AdminDashboardSummary,
} from "../admin.types";


interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
}

// ==========================================
// ACCOUNT MANAGEMENT
// ==========================================

export async function listAdminAccountsApi(
  filters: AdminAccountFilters = {}
): Promise<AdminAccount[]> {
  const params = new URLSearchParams();

  if (filters.role && String(filters.role) !== "all") {
    params.set("role", filters.role);
  }

  if (filters.status && String(filters.status) !== "all") {
    params.set("status", filters.status);
  }

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  const queryString = params.toString();

  const response = await apiRequest<ApiResponse<AdminAccount[]>>(
    `/admin/accounts${queryString ? `?${queryString}` : ""}`
  );

  return response.data;
}

export async function getAdminAccountApi(
  userId: number
): Promise<AdminAccount> {
  const response = await apiRequest<ApiResponse<AdminAccount>>(
    `/admin/accounts/${userId}`
  );

  return response.data;
}

export async function updateAdminAccountStatusApi(
  userId: number,
  payload: UpdateAdminAccountStatusPayload
): Promise<AdminAccount> {
  const response = await apiRequest<ApiResponse<AdminAccount>>(
    `/admin/accounts/${userId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

// ==========================================
// FOOD LISTING MONITOR
// ==========================================

export async function listAdminListingsApi(
  filters: AdminListingFilters = {}
): Promise<AdminListing[]> {
  const params = new URLSearchParams();

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  const queryString = params.toString();

  const response = await apiRequest<ApiResponse<AdminListing[]>>(
    `/admin/listings${queryString ? `?${queryString}` : ""}`
  );

  return response.data;
}

export async function closeAdminListingApi(
  listingId: number
): Promise<void> {
  await apiRequest<ApiResponse<{ removed: boolean }>>(
    `/admin/listings/${listingId}`,
    {
      method: "DELETE",
    }
  );
}


// ==========================================
// READ-ONLY MESSAGE MONITORING
// ==========================================

export async function listAdminMessagesApi(): Promise<
  AdminMonitoredMessage[]
> {
  const response = await apiRequest<ApiResponse<AdminMonitoredMessage[]>>(
    "/admin/messages"
  );

  return response.data;
}

// ==========================================
// ADMIN DASHBOARD SUMMARY
// ==========================================

export async function getAdminDashboardSummaryApi(): Promise<AdminDashboardSummary> {
  const response = await apiRequest<ApiResponse<AdminDashboardSummary>>(
    "/admin/dashboard-summary"
  );

  return response.data;
}