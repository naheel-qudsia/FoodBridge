
import type { ApiErrorPayload } from "../../types/api.types";

// Backend URL
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

// Custom error for API requests
export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

// Reusable function for sending API requests
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);

  // Add JSON content type when sending a request body
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Temporary User ID for local development only
  const testUserId = import.meta.env.VITE_TEST_USER_ID;

  if (import.meta.env.DEV && testUserId) {
    headers.set("x-test-user-id", testUserId);
  }

  // Normalize the request path
  let normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  // Remove /api if it already exists in the path
  normalizedPath = normalizedPath.replace(/^\/api(?=\/|$)/i, "");

  // Send request to backend
  const response = await fetch(
    `${API_BASE_URL}/api${normalizedPath}`,
    {
      ...init,
      headers,
      credentials: "include",
    }
  );

  // Read response
  const responseText = await response.text();

  let responseData: unknown = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }
  }

  // Handle unsuccessful responses
  if (!response.ok) {
    const errorData = responseData as
      | Partial<ApiErrorPayload>
      | null;

    throw new ApiClientError(
      errorData?.message ?? `Request failed (${response.status})`,
      response.status,
      errorData?.details
    );
  }

  return responseData as T;
}
