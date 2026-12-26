import type { BusinessType } from "../../types/user.types";

export interface BusinessProfile {
  id: number;
  userId: number;
  name: string;
  type: BusinessType;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface UpdateBusinessProfilePayload {
  name: string;
  type: BusinessType;
  phone: string;
  address: string;
  city: string;
  country: string;
}
