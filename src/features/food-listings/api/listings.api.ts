import { apiRequest, isUsingMockApi, mockMutations, mockStore } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type { FoodListing, ListingFormPayload } from "../listings.types";

export async function listListingsApi(): Promise<FoodListing[]> {
  if (isUsingMockApi()) return mockStore.listings;
  const res = await apiRequest<{ data: FoodListing[] }>("/listings");
  return res.data;
}

export async function createListingApi(
  business: UserAccount,
  payload: ListingFormPayload
): Promise<FoodListing> {
  if (isUsingMockApi()) return mockMutations.createListing(business, payload);
  const res = await apiRequest<{ data: FoodListing }>("/listings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateListingApi(
  id: number,
  payload: ListingFormPayload
): Promise<FoodListing> {
  if (isUsingMockApi()) return mockMutations.updateListing(id, payload);
  const res = await apiRequest<{ data: FoodListing }>(`/listings/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function closeListingApi(id: number): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.closeListing(id);
    return;
  }
  await apiRequest(`/listings/${id}/close`, { method: "PATCH" });
}

export async function removeListingAdminApi(id: number): Promise<void> {
  if (isUsingMockApi()) {
    mockMutations.removeListing(id);
    return;
  }
  await apiRequest(`/admin/listings/${id}`, { method: "DELETE" });
}
