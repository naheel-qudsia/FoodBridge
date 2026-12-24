import { query, withTransaction } from "../../config/database";
import type { BusinessType, OrganizationType } from "../../types/common.types";
import { ApiError } from "../../utils/api-error";
import type { AuthUserRow, OrganizationProfile } from "./auth.types";
import type { CompleteProfileInput } from "./auth.validation";

const USER_COLUMNS = `
  user_id,
  full_name,
  email,
  password_hash,
  google_sub,
  role,
  account_status,
  profile_completed,
  email_verified_at,
  last_login_at,
  created_at
`;

interface BusinessProfileRow {
  business_name: string;
  business_type: BusinessType;
  contact_phone: string | null;
  address: string;
  city: string | null;
  country: string | null;
}

interface ReceivingOrgProfileRow {
  organization_name: string;
  organization_type: OrganizationType;
  contact_phone: string | null;
  address: string;
  city: string | null;
  country: string | null;
}

export const authRepository = {
  async findById(userId: number): Promise<AuthUserRow | null> {
    const result = await query<AuthUserRow>(
      `SELECT ${USER_COLUMNS}
       FROM users
       WHERE user_id = $1
       LIMIT 1`,
      [userId]
    );
    return result.rows[0] ?? null;
  },

  async findByEmail(email: string): Promise<AuthUserRow | null> {
    const result = await query<AuthUserRow>(
      `SELECT ${USER_COLUMNS}
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );
    return result.rows[0] ?? null;
  },

  async findByGoogleSub(sub: string): Promise<AuthUserRow | null> {
    const result = await query<AuthUserRow>(
      `SELECT ${USER_COLUMNS}
       FROM users
       WHERE google_sub = $1
       LIMIT 1`,
      [sub]
    );
    return result.rows[0] ?? null;
  },

  async findProfileByUser(
    user: Pick<AuthUserRow, "user_id" | "role">
  ): Promise<OrganizationProfile | undefined> {
    if (user.role === "business") {
      const result = await query<BusinessProfileRow>(
        `SELECT business_name, business_type, contact_phone, address, city, country
         FROM businesses
         WHERE user_id = $1
         LIMIT 1`,
        [user.user_id]
      );
      const row = result.rows[0];
      if (!row) return undefined;
      return {
        name: row.business_name,
        type: row.business_type,
        phone: row.contact_phone ?? "",
        address: row.address,
        city: row.city ?? "",
        country: row.country ?? "",
      };
    }

    if (user.role === "receiving_organization") {
      const result = await query<ReceivingOrgProfileRow>(
        `SELECT organization_name, organization_type, contact_phone, address, city, country
         FROM receiving_organizations
         WHERE user_id = $1
         LIMIT 1`,
        [user.user_id]
      );
      const row = result.rows[0];
      if (!row) return undefined;
      return {
        name: row.organization_name,
        type: row.organization_type,
        phone: row.contact_phone ?? "",
        address: row.address,
        city: row.city ?? "",
        country: row.country ?? "",
      };
    }

    return undefined;
  },

  async createEmailAccount(input: {
    fullName: string;
    email: string;
    passwordHash: string;
  }): Promise<AuthUserRow> {
    const result = await query<AuthUserRow>(
      `INSERT INTO users (
         full_name,
         email,
         password_hash,
         role,
         account_status,
         profile_completed
       )
       VALUES ($1, $2, $3, 'user', 'active', FALSE)
       RETURNING ${USER_COLUMNS}`,
      [input.fullName, input.email, input.passwordHash]
    );
    return result.rows[0]!;
  },

  async createGoogleAccount(input: {
    fullName: string;
    email: string;
    sub: string;
  }): Promise<AuthUserRow> {
    const result = await query<AuthUserRow>(
      `INSERT INTO users (
         full_name,
         email,
         google_sub,
         role,
         account_status,
         profile_completed,
         email_verified_at
       )
       VALUES ($1, $2, $3, 'user', 'active', FALSE, now())
       RETURNING ${USER_COLUMNS}`,
      [input.fullName, input.email, input.sub]
    );
    return result.rows[0]!;
  },

  async completeProfile(
    userId: number,
    input: CompleteProfileInput
  ): Promise<{ user: AuthUserRow; profile: OrganizationProfile }> {
    return withTransaction(async (client) => {
      const existing = await client.query<{
        user_id: number;
        email: string;
        role: AuthUserRow["role"];
        profile_completed: boolean;
        account_status: AuthUserRow["account_status"];
      }>(
        `SELECT user_id, email, role, profile_completed, account_status
         FROM users
         WHERE user_id = $1
         FOR UPDATE`,
        [userId]
      );

      const user = existing.rows[0];
      if (!user) {
        throw new ApiError(404, "Account not found.");
      }

      if (user.account_status === "deactivated") {
        throw new ApiError(
          403,
          "Your account has been deactivated. Please contact the FoodBridge administrator."
        );
      }

      if (user.profile_completed || user.role !== "user") {
        throw new ApiError(
          409,
          "Profile has already been completed. Role changes are not permitted."
        );
      }

      // Activate the account immediately once the profile is completed.
      const updatedUserResult = await client.query<AuthUserRow>(
        `UPDATE users
         SET full_name = $2,
             role = $3,
             account_status = 'active',
             profile_completed = TRUE,
             updated_at = now()
         WHERE user_id = $1
         RETURNING ${USER_COLUMNS}`,
        [userId, input.fullName, input.role]
      );

      if (input.role === "business") {
        await client.query(
          `INSERT INTO businesses (
             user_id,
             business_name,
             business_type,
             contact_phone,
             contact_email,
             address,
             city,
             country
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            userId,
            input.name,
            input.type,
            input.phone,
            user.email,
            input.address,
            input.city,
            input.country,
          ]
        );
      } else {
        await client.query(
          `INSERT INTO receiving_organizations (
             user_id,
             organization_name,
             organization_type,
             contact_phone,
             contact_email,
             address,
             city,
             country
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            userId,
            input.name,
            input.type,
            input.phone,
            user.email,
            input.address,
            input.city,
            input.country,
          ]
        );
      }

      return {
        user: updatedUserResult.rows[0]!,
        profile: {
          name: input.name,
          type: input.type,
          phone: input.phone,
          address: input.address,
          city: input.city,
          country: input.country,
        },
      };
    });
  },

  async updateLastLogin(userId: number): Promise<void> {
    await query(
      `UPDATE users
       SET last_login_at = now(), updated_at = now()
       WHERE user_id = $1`,
      [userId]
    );
  },
};
