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
export type AdminListingStatus =
  | "available"
  | "fully_reserved"
  | "completed"
  | "closed"
  | "expired";

export interface AdminListing {
  id: number;
  listingId: number;
  businessId: number;

  businessName: string;
  businessContactName: string;
  businessEmail: string;
  businessPhone: string;
  businessCity: string;

  foodName: string;
  category: string;
  description: string;

  totalQuantity: number;
  reservedQuantity: number;
  collectedQuantity: number;
  availableQuantity: number;
  unit: string;

  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;
  storageInfo: string;
  allergenInfo: string;
  expiryDate: string;

  status: AdminListingStatus;
  createdAt: string;
}

export interface AdminListingFilters {
  status?: AdminListingStatus | "all";
  search?: string;
}