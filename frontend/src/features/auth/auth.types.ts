import type {
  BusinessType,
  OrganizationType,
  UserAccount,
} from "../../types/user.types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateAccountPayload {
  fullName: string;
  email: string;
  password: string;
}

interface CompleteProfileBase {
  fullName: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export type CompleteProfilePayload =
  | (CompleteProfileBase & {
      role: "business";
      type: BusinessType;
    })
  | (CompleteProfileBase & {
      role: "receiving_organization";
      type: OrganizationType;
    });

export interface AuthSession {
  user: UserAccount;
  accessToken: string;
  requiresProfileCompletion: boolean;
}
