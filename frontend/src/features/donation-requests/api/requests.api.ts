import { apiRequest } from "../../../lib/api/client";

import type {
  CreateDonationRequestPayload,
  CreatedDonationRequest,
  DonationRequest,
  IncomingDonationRequest,
  RejectDonationRequestPayload,
  ApprovedDonationRequest,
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

// Retrieve incoming requests for the authenticated Business.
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

// Approve a pending request and reserve its quantity.
export async function approveDonationRequestApi(
  requestId: number
): Promise<ApprovedDonationRequest> {
  const res = await apiRequest<ApiResponse<ApprovedDonationRequest>>(
    `/requests/${requestId}/approve`,
    {
      method: "PATCH",
    }
  );

  return res.data;
}

// Reject a pending request belonging to the authenticated Business.
export async function rejectDonationRequestApi(
  requestId: number,
  payload: RejectDonationRequestPayload = {}
): Promise<CreatedDonationRequest> {
  const res = await apiRequest<ApiResponse<CreatedDonationRequest>>(
    `/requests/${requestId}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return res.data;
}