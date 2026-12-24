
export type UserRole =
  | "admin"
  | "user"
  | "business"
  | "receiving_organization";

export type AccountStatus = "pending" | "active" | "deactivated";

export type AuthProvider = "email" | "google";

export type BusinessType = "restaurant" | "bakery" | "supermarket" | "other";

export type OrganizationType = "NGO" | "orphanage" | "elderly_care_home";

export interface OrganizationProfile {
  name: string;
  type: BusinessType | OrganizationType;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface UserAccount {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
  authProvider?: AuthProvider;
  statusReason?: string;
  createdAt: string;
  profile?: OrganizationProfile;
}
