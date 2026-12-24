
export type UserRole =
  | "admin"
  | "user"
  | "business"
  | "receiving_organization";

export type AccountStatus = "pending" | "active" | "deactivated";

export type AuthProvider = "email" | "google";

export type BusinessType = "restaurant" | "bakery" | "supermarket" | "other";

export type OrganizationType = "NGO" | "orphanage" | "elderly_care_home";

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;  
}