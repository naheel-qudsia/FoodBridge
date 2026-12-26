import { apiRequest } from "../../lib/api/client";
import type { ApiSuccessPayload } from "../../types/api.types";
import type { ConfirmCollectionResult } from "./confirmations.types";

export async function confirmCollectionApi(
  requestId: number,
  confirmationType: "business_handover" | "recipient_receipt"
): Promise<ConfirmCollectionResult> {
  const action =
    confirmationType === "business_handover" ? "handover" : "receipt";
  const response = await apiRequest<
    ApiSuccessPayload<ConfirmCollectionResult>
  >(`/collection-confirmations/requests/${requestId}/${action}`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return response.data;
}

export interface NotCollectedResult {
  requestId: number;
  requestStatus: "not_collected";
  scheduleStatus: "missed";
  releasedQuantity: number;
}

export async function reportNotCollectedApi(
  requestId: number
): Promise<NotCollectedResult> {
  const response = await apiRequest<ApiSuccessPayload<NotCollectedResult>>(
    `/collection-confirmations/requests/${requestId}/not-collected`,
    { method: "POST" }
  );
  return response.data;
}
