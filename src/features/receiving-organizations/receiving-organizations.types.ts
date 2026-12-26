import type { OrganizationType } from "../../types/user.types";

export interface ReceivingOrganizationProfile {
  id: number;
  userId: number;
  name: string;
  type: OrganizationType;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface UpdateReceivingOrganizationPayload {
  name: string;
  type: OrganizationType;
  phone: string;
  address: string;
  city: string;
  country: string;
}
