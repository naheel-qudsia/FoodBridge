import { apiRequest } from "../../../lib/api/client";
import type { ApiSuccessPayload } from "../../../types/api.types";
import type {
  ApprovedRequestWithoutSchedule,
  CreatePickupSchedulePayload,
  PickupSchedule,
  PickupScheduleFormPayload,
  UnscheduledCollectionException,
} from "../pickups.types";

export async function listMyPickupSchedulesApi(): Promise<PickupSchedule[]> {
  const response = await apiRequest<ApiSuccessPayload<PickupSchedule[]>>(
    "/pickups/mine"
  );
  return response.data;
}

export async function listUnscheduledNotCollectedApi(): Promise<
  UnscheduledCollectionException[]
> {
  const response = await apiRequest<
    ApiSuccessPayload<UnscheduledCollectionException[]>
  >("/pickups/not-collected-without-schedule");
  return response.data;
}

export async function listSchedulableRequestsApi(): Promise<
  ApprovedRequestWithoutSchedule[]
> {
  const response = await apiRequest<
    ApiSuccessPayload<ApprovedRequestWithoutSchedule[]>
  >("/pickups/schedulable");
  return response.data;
}

export async function getPickupByRequestIdApi(
  requestId: number
): Promise<PickupSchedule> {
  const response = await apiRequest<ApiSuccessPayload<PickupSchedule>>(
    `/pickups/requests/${requestId}`
  );
  return response.data;
}

export async function createPickupScheduleApi(
  payload: CreatePickupSchedulePayload
): Promise<PickupSchedule> {
  const response = await apiRequest<ApiSuccessPayload<PickupSchedule>>(
    "/pickups",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return response.data;
}

export async function updatePickupScheduleApi(
  scheduleId: number,
  payload: PickupScheduleFormPayload
): Promise<PickupSchedule> {
  const response = await apiRequest<ApiSuccessPayload<PickupSchedule>>(
    `/pickups/${scheduleId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  return response.data;
}

