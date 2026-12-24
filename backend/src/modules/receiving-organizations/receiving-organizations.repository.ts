
import pool from "../../config/database";
import type { QueryResultRow } from "pg";

// 1. Organization types
export type ReceivingOrganizationType = "NGO" | "orphanage" | "elderly_care_home";

// 2. Database result structure
export interface ReceivingOrganizationRow extends QueryResultRow {
  receiving_organization_id: number;
  user_id: number;
  organization_name: string;
  organization_type: ReceivingOrganizationType;
  contact_phone: string | null;
  contact_email: string | null;
  address: string;
  city: string | null;
  country: string | null;
  website_url: string | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
}

// 3. Data required to update an organization
export interface UpdateReceivingOrganizationPayload {
  name: string;
  type: ReceivingOrganizationType;
  phone: string | null;
  contactEmail: string | null;
  address: string;
  city: string | null;
  country: string | null;
  websiteUrl: string | null;
  description: string | null;
}

// 4. Receiving Organization Repository
export const receivingOrganizationsRepository = {

  // Get organization profile by user ID
  async findByUserId(
    userId: number
  ): Promise<ReceivingOrganizationRow | null> {

    const result = await pool.query<ReceivingOrganizationRow>(
      `SELECT
        receiving_organization_id,
        user_id,
        organization_name,
        organization_type,
        contact_phone,
        contact_email,
        address,
        city,
        country,
        website_url,
        description,
        created_at,
        updated_at
      FROM receiving_organizations
      WHERE user_id = $1
      LIMIT 1`,
      [userId]
    );

    return result.rows[0] ?? null;
  },

  // Update organization profile by user ID
  async updateByUserId(
    userId: number,
    payload: UpdateReceivingOrganizationPayload
  ): Promise<ReceivingOrganizationRow | null> {

    const result = await pool.query<ReceivingOrganizationRow>(
      `UPDATE receiving_organizations
       SET
         organization_name = $2,
         organization_type = $3,
         contact_phone = $4,
         contact_email = $5,
         address = $6,
         city = $7,
         country = $8,
         website_url = $9,
         description = $10,
         updated_at = NOW()
       WHERE user_id = $1
       RETURNING
         receiving_organization_id,
         user_id,
         organization_name,
         organization_type,
         contact_phone,
         contact_email,
         address,
         city,
         country,
         website_url,
         description,
         created_at,
         updated_at`,
      [
        userId,
        payload.name,
        payload.type,
        payload.phone,
        payload.contactEmail,
        payload.address,
        payload.city,
        payload.country,
        payload.websiteUrl,
        payload.description,
      ]
    );

    return result.rows[0] ?? null;
  },
};
