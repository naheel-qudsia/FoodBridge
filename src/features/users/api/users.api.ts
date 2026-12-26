import { apiRequest, isUsingMockApi, mockStore, notifyMockStore } from "../../../lib/api/client";
import type { UpdateUserProfilePayload, UserProfile } from "../users.types";

export async function getMyUserProfileApi(userId: number): Promise<UserProfile> {
  if (isUsingMockApi()) {
    const found = mockStore.accounts.find((a) => a.id === userId);
    if (!found) throw new Error("User not found.");
    return found;
  }
  const res = await apiRequest<{ data: UserProfile }>("/users/me");
  return res.data;
}

export async function updateMyUserProfileApi(
  userId: number,
  payload: UpdateUserProfilePayload
): Promise<UserProfile> {
  if (isUsingMockApi()) {
    let updated: UserProfile | undefined;
    mockStore.accounts = mockStore.accounts.map((a) => {
      if (a.id !== userId) return a;
      updated = { ...a, fullName: payload.fullName };
      return updated;
    });
    if (!updated) throw new Error("User not found.");
    notifyMockStore();
    return updated;
  }
  const res = await apiRequest<{ data: UserProfile }>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}
