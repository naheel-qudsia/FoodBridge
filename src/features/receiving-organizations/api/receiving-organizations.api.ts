import { apiRequest, isUsingMockApi, mockStore, notifyMockStore } from "../../../lib/api/client";
import type {
  ReceivingOrganizationProfile,
  UpdateReceivingOrganizationPayload,
} from "../receiving-organizations.types";

export async function getReceivingOrganizationProfileApi(
  userId: number
): Promise<ReceivingOrganizationProfile> {
  if (isUsingMockApi()) {
    const acc = mockStore.accounts.find(
      (a) => a.id === userId && a.role === "receiving_organization"
    );
    if (!acc) throw new Error("Receiving organization profile not found.");
    return {
      id: acc.id,
      userId: acc.id,
      name: acc.profile.name,
      type: acc.profile.type as ReceivingOrganizationProfile["type"],
      phone: acc.profile.phone,
      address: acc.profile.address,
      city: acc.profile.city,
      country: acc.profile.country,
    };
  }
  const res = await apiRequest<{ data: ReceivingOrganizationProfile }>(
    "/receiving-organizations/me"
  );
  return res.data;
}

export async function updateReceivingOrganizationProfileApi(
  userId: number,
  payload: UpdateReceivingOrganizationPayload
): Promise<void> {
  if (isUsingMockApi()) {
    mockStore.accounts = mockStore.accounts.map((a) =>
      a.id === userId ? { ...a, profile: { ...payload } } : a
    );
    notifyMockStore();
    return;
  }
  await apiRequest("/receiving-organizations/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
