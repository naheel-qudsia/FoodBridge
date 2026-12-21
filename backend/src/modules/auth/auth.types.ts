import type { AccountStatus, UserRole } from "../../types/common.types";

// Single source of truth: the registration input type comes from the zod schema.
export type { RegisterBusinessRequest as RegisterBusinessInput } from "./auth.validation";

/** Database row used by login. Password hash is selected only internally. */
export interface AuthUserRow {
  user_id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  account_status: AccountStatus;
  created_at: string;
}

/** Safe database row returned after registration; it contains no password. */
export interface CreatedBusinessUserRow {
  user_id: number;
  full_name: string;
  email: string;
  role: "business";
  account_status: "pending";
  created_at: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
