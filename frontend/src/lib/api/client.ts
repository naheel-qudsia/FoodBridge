
import type { ApiErrorPayload } from "../../types/api.types";

// Store the access token for the current browser tab.
let accessToken: string | null = sessionStorage.getItem(
  "foodbridge_access_token"
);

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

// Support VITE_API_URL with or without the /api suffix.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

// Custom error for API requests.
export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    details?: unknown
  ) {
    super(message);

    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.status = statusCode;
    this.details = details;
  }
}

// Compatibility with code using Developer 1's ApiError name.
export { ApiClientError as ApiError };

// Reusable function for sending API requests.
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);

  // Add JSON content type when sending a request body.
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Attach the JWT when available.
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  // Temporary user ID for local development only.
  // Use it only when a JWT is not available.
  const testUserId = import.meta.env.VITE_TEST_USER_ID;

  if (
    import.meta.env.DEV &&
    testUserId &&
    !headers.has("Authorization")
  ) {
    headers.set("x-test-user-id", testUserId);
  }

  // Normalize the request path.
  let normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  normalizedPath = normalizedPath.replace(/^\/api(?=\/|$)/i, "");

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api${normalizedPath}`,
      {
        ...init,
        headers,
        credentials: "include",
      }
    );
  } catch {
    throw new ApiClientError(
      "Unable to connect to the FoodBridge server.",
      0
    );
  }

  // Handle responses without a body.
  if (response.status === 204) {
    return undefined as T;
  }

  // Read the response.
  const responseText = await response.text();

  let responseData: unknown = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }
  }

  // Handle unsuccessful responses.
  if (!response.ok) {
    const errorData =
      typeof responseData === "object" && responseData !== null
        ? (responseData as Partial<ApiErrorPayload> & {
            error?: string;
          })
        : null;

    const detailText =
      errorData?.details &&
      typeof errorData.details === "object"
        ? Object.entries(
            errorData.details as Record<string, string[] | undefined>
          )
            .map(
              ([field, messages]) =>
                `${field}: ${(messages ?? []).join(", ")}`
            )
            .join(" | ")
        : "";

    const baseMessage =
      errorData?.message ||
      errorData?.error ||
      `Request failed (${response.status})`;

    throw new ApiClientError(
      detailText
        ? `${baseMessage} ${detailText}`
        : baseMessage,
      response.status,
      errorData?.details
    );
  }

  return responseData as T;
}
