
import type { OrganizationType } from "../../types/user.types";

// 1. Organization profile returned by the backend
export interface ReceivingOrganizationProfile {
  id: number;
  userId: number;
  name: string;
  type: OrganizationType;
  phone: string | null;
  contactEmail: string | null;
  address: string;
  city: string | null;
  country: string | null;
  websiteUrl: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

// 2. Data sent when updating an organization profile
export interface UpdateReceivingOrganizationPayload {
  name: string;
  type: OrganizationType;
  phone: string | null;
  contactEmail: string | null;
  address: string;
  city: string | null;
  country: string | null;
  websiteUrl: string | null;
  description: string | null;
}
