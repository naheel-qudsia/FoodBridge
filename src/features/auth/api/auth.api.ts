import { apiRequest, isUsingMockApi, mockStore, notifyMockStore, setAccessToken } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type { AuthSession, LoginPayload, RegisterPayload } from "../auth.types";

export async function loginApi(payload: LoginPayload): Promise<AuthSession> {
  if (isUsingMockApi()) {
    const user = mockStore.accounts.find(
      (a) => a.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (!user) {
      throw new Error(
        "No account found for that email. Try bakery@freshoven.com, pickup@hopefoundation.org, or admin@foodbridge.org."
      );
    }
    if (user.accountStatus !== "active") {
      throw new Error(user.accountStatus === "pending"
        ? "Your account is awaiting administrator approval."
        : "Your account is not active. Contact FoodBridge support.");
    }
    const token = `mock-jwt-${user.id}`;
    setAccessToken(token);
    return { user, accessToken: token };
  }
  const res = await apiRequest<{ data: AuthSession }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res.data.user.accountStatus !== "active") {
    throw new Error("Your account is not active.");
  }
  setAccessToken(res.data.accessToken);
  return res.data;
}

export async function registerApi(payload: RegisterPayload): Promise<UserAccount> {
  if (isUsingMockApi()) {
    if (
      mockStore.accounts.some(
        (a) => a.email.toLowerCase() === payload.email.trim().toLowerCase()
      )
    ) {
      throw new Error("An account with this email already exists.");
    }
    const id = Math.max(0, ...mockStore.accounts.map((a) => a.id)) + 1;
    const created: UserAccount = {
      id,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      role: payload.role,
      accountStatus: "pending",
      createdAt: new Date().toISOString(),
      profile: payload.profile,
    };
    mockStore.accounts = [created, ...mockStore.accounts];
    notifyMockStore();
    return created;
  }
  const res = await apiRequest<{ data: { user: UserAccount } }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function logoutApi(): Promise<void> {
  if (!isUsingMockApi()) {
    await apiRequest("/auth/logout", { method: "POST" });
  }
  setAccessToken(null);
}
