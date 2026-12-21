
import { apiRequest } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type {
  AuthSession,
  LoginPayload,
  RegisterPayload,
} from "../auth.types";

export async function loginApi(
  payload: LoginPayload
): Promise<AuthSession> {
  const res = await apiRequest<{ data: AuthSession }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return res.data;
}

export async function registerApi(
  payload: RegisterPayload
): Promise<UserAccount> {
  const res = await apiRequest<{ data: { user: UserAccount } }>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return res.data.user;
}

export async function logoutApi(): Promise<void> {
  await apiRequest("/auth/logout", {
    method: "POST",
  });
}
