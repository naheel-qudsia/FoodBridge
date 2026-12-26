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

export interface AdminMonitoredMessage {
  id: number;
  requestId: number;
  senderId: number;
  senderName: string;
  senderRole: "business" | "receiving_organization" | "admin" | "user";
  receiverId: number;
  receiverName: string;
  body: string;
  createdAt: string;
  isDeleted: boolean;
}

export interface AdminDashboardSummary {
  summary: {
    accounts: {
      total: number;
      businesses: number;
      organizations: number;
      active: number;
      deactivated: number;
      pending: number;
    };

    listings: {
      total: number;
      available: number;
      fullyReserved: number;
      completed: number;
      closed: number;
      expired: number;
    };

    requests: {
      total: number;
      pending: number;
      approved: number;
      rejected: number;
      cancelled: number;
      collected: number;
      notCollected: number;
    };

    pickups: {
      total: number;
      scheduled: number;
      completed: number;
      cancelled: number;
      missed: number;
    };

    messages: {
      total: number;
    };
  };

  recentActivity: AdminRecentActivity[];
}

export interface AdminRecentActivity {
  id: string;
  type: string;
  description: string;
  createdAt: string;
}