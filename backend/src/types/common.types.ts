export type UserRole = "admin" | "business" | "receiving_organization";

export type AccountStatus = "pending" | "active" | "deactivated";

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
}

