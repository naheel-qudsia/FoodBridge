import type { AccountStatus, UserRole } from "../../types/common.types";

// Single source of truth: the registration input type comes from the zod schema.
export type { RegisterBusinessRequest as RegisterBusinessInput,
   RegisterReceivingOrganizationRequest as RegisterReceivingOrganizationInput } from "./auth.validation";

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
type PublicRegistrationRole = "business" | "receiving_organization";
/** Safe database row returned after registration; it contains no password. */
export interface CreatedUserRow<R extends PublicRegistrationRole = PublicRegistrationRole> {
  user_id: number;
  full_name: string;
  email: string;
  role: "R";
  account_status: "pending";
  created_at: string;
}

export type CreatedBusinessUserRow = CreatedUserRow<"business">;
export type CreatedReceivingOrganizationUserRow = CreatedUserRow<"receiving_organization">;

export interface RegisterInput {
  fullName: string;
  role: UserRole;
  email: string;
  password: string;
  profile: Record<string, unknown>;
}
export interface LoginInput {
  email: string;
  password: string;
}
