export interface ApiErrorPayload {
  success: false;
  message: string;
  code?: string;
  details?: Record<string, string>;
}

export interface ApiSuccessPayload<T> {
  success: true;
  data: T;
  message?: string;
}
