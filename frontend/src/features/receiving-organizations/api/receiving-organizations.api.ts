
import { apiRequest } from "../../../lib/api/client";

import type { ApiSuccessPayload } from "../../../types/api.types";

import type {
  ReceivingOrganizationProfile,
  UpdateReceivingOrganizationPayload,
} from "../receiving-organizations.types";

// GET receiving organization profile
export async function getReceivingOrganizationProfileApi(): Promise<ReceivingOrganizationProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<ReceivingOrganizationProfile>
  >("/receiving-organizations/me");

  return response.data;
}

// UPDATE receiving organization profile
export async function updateReceivingOrganizationProfileApi(
  payload: UpdateReceivingOrganizationPayload
): Promise<ReceivingOrganizationProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<ReceivingOrganizationProfile>
  >("/receiving-organizations/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  return response.data;
}
