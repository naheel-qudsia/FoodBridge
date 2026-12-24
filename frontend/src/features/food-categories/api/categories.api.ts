import { apiRequest } from "../../../lib/api/client";
import type { FoodCategory } from "../categories.types";

export async function listCategoriesApi(): Promise<FoodCategory[]> {
  const res = await apiRequest<{ data: FoodCategory[] }>("/categories");
  return res.data;
}
