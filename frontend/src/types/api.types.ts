
 // Successful API response
export interface ApiSuccessPayload<T> {
  success: true;
  data: T;
  message?: string;
}

// Error API response
export interface ApiErrorPayload {
  success: false;
  message: string;
  details?: unknown;
}
