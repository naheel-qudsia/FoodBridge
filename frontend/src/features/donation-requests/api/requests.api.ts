
import { apiRequest } from "../../../lib/api/client";

import type {
  CreateDonationRequestPayload,
  CreatedDonationRequest,
  DonationRequest,
  IncomingDonationRequest,
} from "../requests.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// Submit a donation request.
export async function createDonationRequestApi(
  payload: CreateDonationRequestPayload
): Promise<CreatedDonationRequest> {
  const res = await apiRequest<ApiResponse<CreatedDonationRequest>>(
    "/requests",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return res.data;
}

// Retrieve the current organization's requests.
export async function listMyRequestsApi(): Promise<DonationRequest[]> {
  const res = await apiRequest<ApiResponse<DonationRequest[]>>(
    "/requests/mine"
  );

  return res.data;
}

// Retrieve incoming requests for the authenticated business.
export async function listIncomingRequestsApi(): Promise<
  IncomingDonationRequest[]
> {
  const res = await apiRequest<ApiResponse<IncomingDonationRequest[]>>(
    "/requests/incoming"
  );

  return res.data;
}

// Cancel an organization's own pending request.
export async function cancelDonationRequestApi(
  requestId: number
): Promise<CreatedDonationRequest> {
  const res = await apiRequest<ApiResponse<CreatedDonationRequest>>(
    `/requests/${requestId}/cancel`,
    {
      method: "PATCH",
    }
  );

  return res.data;
}
