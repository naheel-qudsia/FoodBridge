
import { ApiError } from "../../utils/api-error";

import {
  receivingOrganizationsRepository,
  type ReceivingOrganizationRow,
  type UpdateReceivingOrganizationPayload,
  type ReceivingOrganizationType,
} from "./receiving-organizations.repository";

// 1. Define the profile returned by the service
export interface ReceivingOrganizationProfile {
  id: number;
  userId: number;
  name: string;
  type: ReceivingOrganizationType;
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
function formatOrganizationProfile(
  row: ReceivingOrganizationRow
): ReceivingOrganizationProfile {
  return {
    id: row.receiving_organization_id,
    userId: row.user_id,
    name: row.organization_name,
    type: row.organization_type,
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

// 3. Receiving Organization Service
export const receivingOrganizationsService = {

  // Get organization profile
  async getMyOrganization(
    userId: number
  ): Promise<ReceivingOrganizationProfile> {

    const organization =
      await receivingOrganizationsRepository.findByUserId(userId);

    if (!organization) {
      throw new ApiError(
        404,
        "Receiving organization profile not found."
      );
    }

    return formatOrganizationProfile(organization);
  },

  // Update organization profile
  async updateMyOrganization(
    userId: number,
    payload: UpdateReceivingOrganizationPayload
  ): Promise<ReceivingOrganizationProfile> {

    const updated =
      await receivingOrganizationsRepository.updateByUserId(
        userId,
        payload
      );

    if (!updated) {
      throw new ApiError(
        404,
        "Receiving organization profile not found."
      );
    }

    return formatOrganizationProfile(updated);
  },
};
