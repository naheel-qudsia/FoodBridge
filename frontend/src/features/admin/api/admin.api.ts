import { apiRequest } from "../../../lib/api/client";

import type {
  AdminAccount,
  AdminAccountFilters,
  UpdateAdminAccountStatusPayload,
} from "../admin.types";

interface ApiResponse<T> {
  data: T;
}

export async function listAdminAccountsApi(
  filters: AdminAccountFilters = {}
): Promise<AdminAccount[]> {
  const params = new URLSearchParams();

  if (filters.role) {
    params.set("role", filters.role);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.search) {
    params.set("search", filters.search);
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