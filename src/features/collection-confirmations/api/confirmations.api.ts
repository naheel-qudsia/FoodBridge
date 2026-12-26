import { apiRequest, isUsingMockApi, mockMutations } from "../../../lib/api/client";
import type { DonationRequest } from "../../donation-requests/requests.types";

export async function confirmHandoverApi(requestId: number): Promise<DonationRequest> {
  if (isUsingMockApi()) {
    return mockMutations.confirmCollection(requestId, "business");
  }
  const res = await apiRequest<{ data: DonationRequest }>(
    `/confirmations/${requestId}/handover`,
    { method: "POST" }
  );
  return res.data;
}

export async function confirmReceiptApi(requestId: number): Promise<DonationRequest> {
  if (isUsingMockApi()) {
    return mockMutations.confirmCollection(requestId, "receiving_organization");
  }
  const res = await apiRequest<{ data: DonationRequest }>(
    `/confirmations/${requestId}/receipt`,
    { method: "POST" }
  );
  return res.data;
}

export async function markNotCollectedApi(requestId: number): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.setRequestStatus(
      requestId,
      "not_collected",
      "Marked as not collected after pickup window."
    );
    return;
  }
  await apiRequest(`/confirmations/${requestId}/not-collected`, { method: "POST" });
}
