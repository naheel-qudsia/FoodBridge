
import { ApiError } from "../../utils/api-error";

import {
  businessesRepository,
  type BusinessRow,
  type UpdateBusinessPayload,
  type BusinessType,
} from "./businesses.repository";

// 1. Define the profile returned by the service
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
  createdAt: Date;
  updatedAt: Date;
}

// 2. Convert database row into an API-friendly object
function formatBusinessProfile(
  row: BusinessRow
): BusinessProfile {
  return {
    id: row.business_id,
    userId: row.user_id,
    name: row.business_name,
    type: row.business_type,
    phone: row.contact_phone,
    contactEmail: row.contact_email,
    address: row.address,
    city: row.city,
    country: row.country,
    websiteUrl: row.website_url,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// 3. Business service
export const businessesService = {

  // Get business profile
  async getMyBusiness(
    userId: number
  ): Promise<BusinessProfile> {

    const business =
      await businessesRepository.findByUserId(userId);

    if (!business) {
      throw new ApiError(
        404,
        "Business profile not found."
      );
    }

    return formatBusinessProfile(business);
  },

  // Update business profile
  async updateMyBusiness(
    userId: number,
    payload: UpdateBusinessPayload
  ): Promise<BusinessProfile> {

    const updated =
      await businessesRepository.updateByUserId(
        userId,
        payload
      );

    if (!updated) {
      throw new ApiError(
        404,
        "Business profile not found."
      );
    }

    return formatBusinessProfile(updated);
  },
};
