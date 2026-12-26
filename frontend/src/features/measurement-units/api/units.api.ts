import { apiRequest } from "../../../lib/api/client";
import type { ApiSuccessPayload } from "../../../types/api.types";
import type { MeasurementUnit } from "../units.types";

export async function listUnitsApi(): Promise<MeasurementUnit[]> {
  const res = await apiRequest<ApiSuccessPayload<MeasurementUnit[]>>("/units");
  return res.data;
}
