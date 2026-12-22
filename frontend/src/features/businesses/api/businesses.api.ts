
import { apiRequest } from "../../../lib/api/client";

import type { ApiSuccessPayload } from "../../../types/api.types";

import type {
  BusinessProfile,
  UpdateBusinessProfilePayload,
} from "../businesses.types";

// GET business profile
export async function getBusinessProfileApi(): Promise<BusinessProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<BusinessProfile>
  >("/businesses/me");

  return response.data;
}

// UPDATE business profile
export async function updateBusinessProfileApi(
  payload: UpdateBusinessProfilePayload
): Promise<BusinessProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<BusinessProfile>
  >("/businesses/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  return response.data;
}
