import { apiRequest, isUsingMockApi, mockMutations, mockStore } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type { CreateDonationRequestPayload, DonationRequest } from "../requests.types";

export async function listRequestsApi(): Promise<DonationRequest[]> {
  if (isUsingMockApi()) return mockStore.requests;
  const res = await apiRequest<{ data: DonationRequest[] }>("/requests");
  return res.data;
}

export async function createRequestApi(
  org: UserAccount,
  payload: CreateDonationRequestPayload
): Promise<DonationRequest> {
  if (isUsingMockApi()) {
    return mockMutations.createRequest(org, payload.listingId, payload.requestedQuantity);
  }
  const res = await apiRequest<{ data: DonationRequest }>("/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function approveRequestApi(requestId: number): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.setRequestStatus(requestId, "approved");
    return;
  }
  await apiRequest(`/requests/${requestId}/approve`, { method: "PATCH" });
}

export async function rejectRequestApi(requestId: number, reason?: string): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.setRequestStatus(requestId, "rejected", reason);
    return;
  }
  await apiRequest(`/requests/${requestId}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}

export async function cancelRequestApi(requestId: number): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.setRequestStatus(requestId, "cancelled");
    return;
  }
  await apiRequest(`/requests/${requestId}/cancel`, { method: "PATCH" });
}
