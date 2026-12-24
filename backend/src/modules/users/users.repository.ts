
import pool from "../../config/database";
import type { UserProfileRecord } from "./users.types";

export const usersRepository = {

  // Find user profile by user ID
  async findById(userId: number): Promise<UserProfileRecord | null> {

    const result = await pool.query<UserProfileRecord>(
      `SELECT
        user_id,
        full_name,
        email,
        role,
        account_status,
        created_at,
        updated_at
      FROM users
      WHERE user_id = $1
      LIMIT 1`,
      [userId]
    );

    return result.rows[0] ?? null;
  },

  // Update user's full name
  async updateFullName(
    userId: number,
    fullName: string
  ): Promise<UserProfileRecord | null> {

    const result = await pool.query<UserProfileRecord>(
      `UPDATE users
       SET
         full_name = $2,
         updated_at = NOW()
       WHERE user_id = $1
       RETURNING
         user_id,
         full_name,
         email,
         role,
         account_status,
         created_at,
         updated_at`,
      [userId, fullName]
    );

    return result.rows[0] ?? null;
  },
};
