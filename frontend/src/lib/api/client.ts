
let accessToken: string | null = sessionStorage.getItem("foodbridge_access_token");

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (token) {
    sessionStorage.setItem("foodbridge_access_token", token);
  } else {
    sessionStorage.removeItem("foodbridge_access_token");
  }
}

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${accessToken}`);

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Unable to connect to the FoodBridge server.",
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";

  let data: unknown;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorData =
      typeof data === "object" && data !== null
        ? (data as {
            message?: string;
            error?: string;
            details?: Record<string, string[] | undefined>;
          })
        : undefined;

    // Validation errors arrive as { details: { field: ["message"] } }.
    const detailText = errorData?.details
      ? Object.entries(errorData.details)
          .map(([field, messages]) => `${field}: ${(messages ?? []).join(", ")}`)
          .join(" | ")
      : "";

    const baseMessage =
      errorData?.message ||
      errorData?.error ||
      `Request failed (${response.status})`;

    throw new ApiError(
      detailText ? `${baseMessage} ${detailText}` : baseMessage,
      response.status,
      errorData?.details
    );
  }

  return data as T;
}
