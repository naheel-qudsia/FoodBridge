import type { AccountStatus, UserAccount, UserRole } from "../../types/user.types";

export interface AccountFilterParams {
  search?: string;
  role?: "all" | UserRole;
  status?: "all" | AccountStatus;
}

export interface UpdateAccountStatusPayload {
  accountStatus: AccountStatus;
  reason?: string;
}

export type ManagedAccount = UserAccount;
