import { apiRequest, isUsingMockApi, mockStore, notifyMockStore } from "../../../lib/api/client";
import type { BusinessProfile, UpdateBusinessProfilePayload } from "../businesses.types";

export async function getBusinessProfileApi(userId: number): Promise<BusinessProfile> {
  if (isUsingMockApi()) {
    const acc = mockStore.accounts.find((a) => a.id === userId && a.role === "business");
    if (!acc) throw new Error("Business profile not found.");
    return {
      id: acc.id,
      userId: acc.id,
      name: acc.profile.name,
      type: acc.profile.type as BusinessProfile["type"],
      phone: acc.profile.phone,
      address: acc.profile.address,
      city: acc.profile.city,
      country: acc.profile.country,
    };
  }
  const res = await apiRequest<{ data: BusinessProfile }>("/businesses/me");
  return res.data;
}

export async function updateBusinessProfileApi(
  userId: number,
  payload: UpdateBusinessProfilePayload
): Promise<void> {
  if (isUsingMockApi()) {
    mockStore.accounts = mockStore.accounts.map((a) =>
      a.id === userId ? { ...a, profile: { ...payload } } : a
    );
    notifyMockStore();
    return;
  }
  await apiRequest("/businesses/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
