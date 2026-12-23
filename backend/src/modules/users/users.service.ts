
import { ApiError } from "../../utils/api-error";

import { usersRepository } from "./users.repository";

import type {UserProfileRecord, UserProfile, UpdateUserInput} from "./users.types";

// 1. Convert database row into an API-friendly object
function formatUserProfile(row: UserProfileRecord): UserProfile {
  return {
    id: row.user_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    accountStatus: row.account_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// 2. Personal User Service
export const usersService = {

  // Get personal user profile
  async getMe(userId: number): Promise<UserProfile> {

    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    return formatUserProfile(user);
  },

  // Update personal user profile
  async updateMe(
    userId: number,
    input: UpdateUserInput
  ): Promise<UserProfile> {

    const updated = await usersRepository.updateFullName(
      userId,
      input.fullName.trim()
    );

    if (!updated) {
      throw new ApiError(404, "User not found.");
    }

    return formatUserProfile(updated);
  },
};
