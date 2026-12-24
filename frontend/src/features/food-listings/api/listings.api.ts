
import { apiRequest } from "../../../lib/api/client";
import type {
  FoodListing,
  ListingFormPayload,
} from "../listings.types";

interface ApiResponse<T> {
  data: T;
}

export async function listListingsApi(): Promise<FoodListing[]> {
  const res = await apiRequest<ApiResponse<FoodListing[]>>(
    "/food-listings"
  );

  return res.data;
}

export async function createListingApi(
  payload: ListingFormPayload
): Promise<FoodListing> {
  const res = await apiRequest<ApiResponse<FoodListing>>(
    "/food-listings",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return res.data;
}

export async function updateListingApi(
  id: number,
  payload: ListingFormPayload
): Promise<FoodListing> {
  const res = await apiRequest<ApiResponse<FoodListing>>(
    `/food-listings/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return res.data;
}
