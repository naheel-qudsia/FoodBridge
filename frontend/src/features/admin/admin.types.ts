export type AdminManagedRole =
  | "business"
  | "receiving_organization";

export type AdminAccountStatus =
  | "pending"
  | "active"
  | "deactivated";

export interface AdminAccount {
  userId: number;
  fullName: string;
  email: string;
  role: AdminManagedRole;
  accountStatus: AdminAccountStatus;
  profileCompleted: boolean;

  accountName: string | null;
  accountType: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  websiteUrl: string | null;
  description: string | null;

  createdAt: string | null;
  lastLoginAt: string | null;
}

export interface AdminAccountFilters {
  role?: AdminManagedRole;
  status?: AdminAccountStatus;
  search?: string;
}

export interface UpdateAdminAccountStatusPayload {
  status: "active" | "deactivated";
}