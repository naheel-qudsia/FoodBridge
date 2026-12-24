import { apiRequest, setAccessToken } from "../../../lib/api/client";
import type { UserAccount } from "../../../types/user.types";
import type {
  AuthSession,
  CompleteProfilePayload,
  CreateAccountPayload,
  LoginPayload,
} from "../auth.types";

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function loginApi(payload: LoginPayload): Promise<AuthSession> {
  const response = await apiRequest<ApiEnvelope<AuthSession>>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setAccessToken(response.data.accessToken);
  return response.data;
}

export async function createAccountApi(
  payload: CreateAccountPayload
): Promise<AuthSession> {
  const response = await apiRequest<ApiEnvelope<AuthSession>>(
    "/auth/register/account",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  setAccessToken(response.data.accessToken);
  return response.data;
}

export async function googleAuthApi(idToken: string): Promise<AuthSession> {
  const response = await apiRequest<ApiEnvelope<AuthSession>>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
  setAccessToken(response.data.accessToken);
  return response.data;
}

export async function completeProfileApi(
  payload: CompleteProfilePayload
): Promise<AuthSession> {
  const response = await apiRequest<ApiEnvelope<AuthSession>>(
    "/auth/register/profile",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  setAccessToken(response.data.accessToken);
  return response.data;
}

export async function getCurrentUserApi(): Promise<UserAccount> {
  const response = await apiRequest<ApiEnvelope<{ user: UserAccount }>>(
    "/auth/me",
    {
      method: "GET",
    }
  );
  return response.data.user;
}

export async function logoutApi(): Promise<void> {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    setAccessToken(null);
  }
}
