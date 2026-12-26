export type Id = number;

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ToastNotice {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  description?: string;
}
