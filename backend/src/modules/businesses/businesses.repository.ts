
import pool from "../../config/database";
import type { QueryResultRow } from "pg";

// 1. Business types
export type BusinessType =  "restaurant" | "bakery" | "supermarket"| "other";

// 2. Database result structure
export interface BusinessRow extends QueryResultRow {
  business_id: number;
  user_id: number;
  business_name: string;
  business_type: BusinessType;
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

// 3. Data required to update a business
export interface UpdateBusinessPayload {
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

// 4. Business repository
export const businessesRepository = {

  // Get business profile by user ID
  async findByUserId(
    userId: number
  ): Promise<BusinessRow | null> {

    const result = await pool.query<BusinessRow>(
      `SELECT
        business_id,
        user_id,
        business_name,
        business_type,
        contact_phone,
        contact_email,
        address,
        city,
        country,
        website_url,
        description,
        created_at,
        updated_at
      FROM businesses
      WHERE user_id = $1
      LIMIT 1`,
      [userId]
    );

    return result.rows[0] ?? null;
  },

  // Update business profile by user ID
  async updateByUserId(
    userId: number,
    payload: UpdateBusinessPayload
  ): Promise<BusinessRow | null> {

    const result = await pool.query<BusinessRow>(
      `UPDATE businesses
       SET
         business_name = $2,
         business_type = $3,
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
         business_id,
         user_id,
         business_name,
         business_type,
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
