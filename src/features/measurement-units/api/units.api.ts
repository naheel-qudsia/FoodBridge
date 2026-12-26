import { apiRequest, isUsingMockApi, mockStore } from "../../../lib/api/client";
import type { MeasurementUnit } from "../units.types";

export async function listUnitsApi(): Promise<MeasurementUnit[]> {
  if (isUsingMockApi()) return mockStore.units;
  const res = await apiRequest<{ data: MeasurementUnit[] }>("/units");
  return res.data;
}
