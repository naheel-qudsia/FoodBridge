
import type { QueryResultRow } from "pg";

import type {UserRole, AccountStatus} from "../../types/common.types";

// 1. Structure returned from PostgreSQL
export interface UserProfileRecord extends QueryResultRow {
  user_id: number;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  created_at: Date;
  updated_at: Date;
}

// 2. Personal profile returned by the service
export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 3. Information accepted when updating the profile
export interface UpdateUserInput {
  fullName: string;
}
