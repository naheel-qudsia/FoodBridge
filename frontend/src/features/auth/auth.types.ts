import type {
  BusinessType,
  OrganizationType,
  UserAccount,
} from "../../types/user.types";

export interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterBaseFields {
  fullName: string;
  email: string;
  password: string;
}

interface RegisterProfileFields {
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

/** KAN-114: Business registration. */
export interface RegisterBusinessPayload extends RegisterBaseFields {
  role: "business";
  profile: RegisterProfileFields & { type: BusinessType };
}

/** KAN-115: Receiving Organization registration (NGO, orphanage, elderly care home). */
export interface RegisterOrganizationPayload extends RegisterBaseFields {
  role: "receiving_organization";
  profile: RegisterProfileFields & { type: OrganizationType };
}

export type RegisterPayload = RegisterBusinessPayload | RegisterOrganizationPayload;

export interface AuthSession {
  user: UserAccount;
  accessToken: string;
}
