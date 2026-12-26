import type {
  AccountStatus,
  UserRole,
} from "../../types/common.types";

export type ManagedAccountRole = Extract<
  UserRole,
  "business" | "receiving_organization"
>;

export type ManagedAccountStatus = Extract<
  AccountStatus,
  "active" | "deactivated"
>;

export interface AdminAccountFilters {
  role?: ManagedAccountRole;
  status?: AccountStatus;
  search?: string;
}

export interface AdminAccountRow {
  user_id: number;
  full_name: string;
  email: string;
  role: ManagedAccountRole;
  account_status: AccountStatus;
  profile_completed: boolean;
  created_at: Date | string;
  last_login_at: Date | string | null;

  account_name: string | null;
  account_type: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  website_url: string | null;
  description: string | null;
}