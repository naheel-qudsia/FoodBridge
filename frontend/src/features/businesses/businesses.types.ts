
import type { BusinessType } from "../../types/user.types";

// 1. Business profile returned by the backend
export interface BusinessProfile {
  id: number;
  userId: number;
  name: string;
  type: BusinessType;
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

// 2. Data sent when updating a business profile
export interface UpdateBusinessProfilePayload {
  name: string;
  type: BusinessType;
  phone: string | null;
  contactEmail: string | null;
  address: string;
  city: string | null;
  country: string | null;
  websiteUrl: string | null;
  description: string | null;
}
