import { apiRequest } from "../../../lib/api/client";
import type { ApiSuccessPayload } from "../../../types/api.types";
import type { FoodCategory } from "../categories.types";

export async function listCategoriesApi(): Promise<FoodCategory[]> {
  const res = await apiRequest<ApiSuccessPayload<FoodCategory[]>>(
    "/categories"
  );
  return res.data;
}
