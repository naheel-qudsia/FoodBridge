
import { apiRequest } from "../../../lib/api/client";

import type { ApiSuccessPayload } from "../../../types/api.types";

import type {
  UserProfile,
  UpdateUserProfilePayload,
} from "../users.types";

// GET personal user profile
export async function getMyUserProfileApi(): Promise<UserProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<UserProfile>
  >("/users/me");

  return response.data;
}

// UPDATE personal user profile
export async function updateMyUserProfileApi(
  payload: UpdateUserProfilePayload
): Promise<UserProfile> {

  const response = await apiRequest<
    ApiSuccessPayload<UserProfile>
  >("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  return response.data;
}
