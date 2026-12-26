import { apiRequest, isUsingMockApi, mockStore } from "../../../lib/api/client";
import type { FoodCategory } from "../categories.types";

export async function listCategoriesApi(): Promise<FoodCategory[]> {
  if (isUsingMockApi()) return mockStore.categories;
  const res = await apiRequest<{ data: FoodCategory[] }>("/categories");
  return res.data;
}
