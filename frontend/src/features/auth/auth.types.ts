import type { BusinessType, UserAccount } from "../../types/user.types";

export interface LoginPayload {
  email: string;
  password: string;
}

/** KAN-114 registration payload. Receiving Organization registration is KAN-115. */
export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: "business";
  profile: {
    name: string;
    type: BusinessType;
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
