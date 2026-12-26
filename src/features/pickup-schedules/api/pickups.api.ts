import { apiRequest, isUsingMockApi, mockMutations, mockStore } from "../../../lib/api/client";
import type { PickupSchedule, PickupSchedulePayload } from "../pickups.types";

export async function listPickupsApi(): Promise<PickupSchedule[]> {
  if (isUsingMockApi()) return mockStore.pickups;
  const res = await apiRequest<{ data: PickupSchedule[] }>("/pickups");
  return res.data;
}

export async function savePickupScheduleApi(payload: PickupSchedulePayload): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.upsertPickup(payload);
    return;
  }
  await apiRequest(`/pickups/${payload.requestId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
