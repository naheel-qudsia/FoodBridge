
import type {UserRole,AccountStatus} from "../../types/user.types";

// Personal user profile returned by the backend
export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

// Data sent when updating the personal profile
export interface UpdateUserProfilePayload {
  fullName: string;
}
