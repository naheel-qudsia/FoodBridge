export type UserRole =
  | "admin"
  | "user"
  | "business"
  | "receiving_organization";

export type AccountStatus = "pending" | "active" | "deactivated";

export type AuthProvider = "email" | "google";

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
}
