import type { UserAccount } from "../../types/user.types";

export type UserProfile = UserAccount;

export interface UpdateUserProfilePayload {
  fullName: string;
}
