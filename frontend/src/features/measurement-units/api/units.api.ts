import { apiRequest } from "../../../lib/api/client";
import type { MeasurementUnit } from "../units.types";

export async function listUnitsApi(): Promise<MeasurementUnit[]> {
  const res = await apiRequest<{ data: MeasurementUnit[] }>("/units");
  return res.data;
}
