import type {
  AccountStatus,
  AuthProvider,
  BusinessType,
  OrganizationType,
  UserRole,
} from "../../types/common.types";

export interface AuthUserRow {
  user_id: number;
  full_name: string;
  email: string;
  password_hash: string | null;
  google_sub: string | null;
  role: UserRole;
  account_status: AccountStatus;
  profile_completed: boolean;
  email_verified_at: string | null;
  last_login_at: string | null;
  created_at: string;
}

export interface OrganizationProfile {
  name: string;
  type: BusinessType | OrganizationType;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
  authProvider: AuthProvider;
  createdAt: string;
  profile?: OrganizationProfile;
}

export interface AuthSessionResult {
  accessToken: string;
  user: PublicUser;
  requiresProfileCompletion: boolean;
}
