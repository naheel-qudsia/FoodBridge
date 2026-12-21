import { query, withTransaction } from "../../config/database";
import type {
  AuthUserRow,
  CreatedBusinessUserRow,
  RegisterBusinessInput,
} from "./auth.types";

export const authRepository = {
  async findByEmail(email: string): Promise<AuthUserRow | null> {
    const result = await query<AuthUserRow>(
      `
      SELECT
        user_id,
        full_name,
        email,
        password_hash,
        role,
        account_status,
        created_at
      FROM users
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1
      `,
      [email.trim().toLowerCase()]
    );

    return result.rows[0] ?? null;
  },

  /**
   * Creates the user and the Business profile atomically.
   * If the profile insert fails, the user insert is rolled back.
   *
   * Tables and columns follow the approved ERD:
   *   users(full_name, email, password_hash, role, account_status)
   *   businesses(user_id, business_name, business_type, contact_phone, address, city, country)
   */
  async createBusinessAccount(
    input: RegisterBusinessInput,
    passwordHash: string
  ): Promise<CreatedBusinessUserRow> {
    return withTransaction(async (client) => {
      const userResult = await client.query<CreatedBusinessUserRow>(
        `
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          role,
          account_status
        )
        VALUES ($1, $2, $3, 'business', 'pending')
        RETURNING
          user_id,
          full_name,
          email,
          role,
          account_status,
          created_at
        `,
        [input.fullName.trim(), input.email.trim().toLowerCase(), passwordHash]
      );

      const createdUser = userResult.rows[0];
      if (!createdUser) {
        throw new Error("The Business user could not be created.");
      }

      await client.query(
        `
        INSERT INTO businesses (
          user_id,
          business_name,
          business_type,
          contact_phone,
          address,
          city,
          country
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
        [
          createdUser.user_id,
          input.profile.name.trim(),
          input.profile.type,
          input.profile.phone.trim(),
          input.profile.address.trim(),
          input.profile.city.trim(),
          input.profile.country.trim(),
        ]
      );

      return createdUser;
    });
  },
};
