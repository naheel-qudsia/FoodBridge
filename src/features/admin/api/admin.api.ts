import { apiRequest, isUsingMockApi, mockMutations, mockStore } from "../../../lib/api/client";
import type { ManagedAccount, UpdateAccountStatusPayload } from "../admin.types";

export async function listAccountsApi(signal?: AbortSignal): Promise<ManagedAccount[]> {
  if (isUsingMockApi()) {
    return mockStore.accounts.map(account => ({ ...account, profile: { ...account.profile } }));
  }
  const res = await apiRequest<{ data: ManagedAccount[] }>("/admin/accounts", { cache: "no-store", signal });
  return res.data;
}

export async function listPendingAccountsApi(): Promise<ManagedAccount[]> {
  if (isUsingMockApi()) {
    return mockStore.accounts.filter((account) => account.accountStatus === "pending")
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id - a.id);
  }
  const res = await apiRequest<{ data: ManagedAccount[] }>("/admin/accounts/pending", { cache: "no-store" });
  return res.data;
}

export async function updateAccountStatusApi(
  accountId: number,
  payload: UpdateAccountStatusPayload
): Promise<ManagedAccount> {
  if (isUsingMockApi()) {
    const account = mockStore.accounts.find(a => a.id === accountId && a.role !== "admin");
    if (!account) throw new Error("Target non-admin account not found.");
    if (payload.accountStatus !== "active" || account.accountStatus !== "pending") throw new Error("Only pending accounts can be approved.");
    return mockMutations.updateAccountStatus(
      accountId,
      payload.accountStatus,
      payload.reason
    );
  }
  const res = await apiRequest<{ data: ManagedAccount }>(
    `/admin/accounts/${accountId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function reactivateAccountApi(accountId: number, reason?: string): Promise<ManagedAccount> {
  if (isUsingMockApi()) {
    const account = mockStore.accounts.find(a => a.id === accountId && a.role !== "admin");
    if (!account) throw new Error("Target non-admin account not found.");
    if (account.accountStatus !== "deactivated") throw new Error("Only deactivated accounts can be reactivated.");
    if (reason && reason.trim().length > 500) throw new Error("Reason must be at most 500 characters.");
    return mockMutations.updateAccountStatus(accountId, "active", reason?.trim() || undefined);
  }
  const res = await apiRequest<{ data: ManagedAccount }>(`/admin/accounts/${accountId}/reactivate`, {
    method: "PATCH", body: JSON.stringify({ reason }),
  });
  return res.data;
}

export async function deactivateAccountApi(accountId: number, reason?: string): Promise<ManagedAccount> {
  if (isUsingMockApi()) {
    const account = mockStore.accounts.find(a => a.id === accountId && a.role !== "admin");
    if (!account) throw new Error("Target non-admin account not found.");
    if (!["active", "pending"].includes(account.accountStatus)) throw new Error("Only active or pending accounts can be deactivated.");
    if (reason && reason.trim().length > 500) throw new Error("Reason must be at most 500 characters.");
    return mockMutations.updateAccountStatus(accountId, "deactivated", reason?.trim() || undefined);
  }
  const res = await apiRequest<{ data: ManagedAccount }>(`/admin/accounts/${accountId}/deactivate`, {
    method: "PATCH", body: JSON.stringify({ reason }),
  });
  return res.data;
}

export async function getAccountDetailsApi(accountId: number, signal?: AbortSignal): Promise<ManagedAccount> {
  if (!Number.isSafeInteger(accountId) || accountId <= 0 || accountId > 2147483647) {
    throw new Error("Invalid account ID.");
  }
  if (isUsingMockApi()) {
    const account = mockStore.accounts.find(a => a.id === accountId);
    if (!account) throw new Error("Account not found.");
    return { ...account, profile: { ...account.profile } };
  }
  const res = await apiRequest<{ data: ManagedAccount }>(`/admin/accounts/${accountId}`, {
    cache: "no-store", signal,
  });
  return res.data;
}
