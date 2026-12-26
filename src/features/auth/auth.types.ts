import type { BusinessType, OrganizationType, UserAccount, UserRole } from "../../types/user.types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: Exclude<UserRole, "admin">;
  profile: {
    name: string;
    type: BusinessType | OrganizationType;
    phone: string;
    address: string;
    city: string;
    country: string;
  };
}

export interface AuthSession {
  user: UserAccount;
  accessToken: string;
}
