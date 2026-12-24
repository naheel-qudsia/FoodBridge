import type { NextFunction, Request, Response } from "express";
import { query } from "../config/database";
import type { AccountStatus, UserRole } from "../types/common.types";
import { ApiError } from "../utils/api-error";
import { verifyAccessToken } from "../utils/tokens";

interface AuthStateRow {
  user_id: number;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  profile_completed: boolean;
}

function extractBearerToken(header: string | undefined): string {
  if (!header) return "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? "";
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = extractBearerToken(req.header("authorization"));

    if (!token) {
      throw new ApiError(401, "Authentication required.");
    }

    const decoded = verifyAccessToken(token);

    if (
      !decoded ||
      typeof decoded.id !== "number" ||
      !Number.isInteger(decoded.id) ||
      decoded.id <= 0
    ) {
      throw new ApiError(401, "Invalid or expired access token.");
    }

    // Always load fresh role/status/profile state from PostgreSQL rather than trusting JWT claims.
    const result = await query<AuthStateRow>(
      `SELECT user_id, email, role, account_status, profile_completed
       FROM users
       WHERE user_id = $1
       LIMIT 1`,
      [decoded.id]
    );

    const user = result.rows[0];
    if (!user) {
      throw new ApiError(401, "Authentication required.");
    }

    if (user.account_status === "deactivated") {
      throw new ApiError(
        403,
        "Your account has been deactivated. Please contact the FoodBridge administrator."
      );
    }

    req.user = {
      id: user.user_id,
      email: user.email,
      role: user.role,
      accountStatus: user.account_status,
      profileCompleted: user.profile_completed,
    };

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(401, "Invalid or expired access token.")
    );
  }
}
