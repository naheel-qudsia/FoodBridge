import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../types/common.types";
import { ApiError } from "../utils/api-error";

function assertActiveUser(req: Request): void {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }

  if (req.user.accountStatus === "deactivated") {
    throw new ApiError(
      403,
      "Your account has been deactivated. Please contact the FoodBridge administrator."
    );
  }

  if (req.user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Your account is not active. Please contact the FoodBridge administrator."
    );
  }
}

/**
 * Ensures the authenticated user's account is active (blocks deactivated and non-active accounts).
 * Allows basic 'user' accounts that have not yet completed Step 2 profile setup.
 */
export function requireActiveAccount(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    assertActiveUser(req);
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Ensures the authenticated user is active, has completed their profile (not basic 'user' role),
 * and optionally matches one of the allowed roles.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      assertActiveUser(req);

      if (!req.user!.profileCompleted || req.user!.role === "user") {
        throw new ApiError(
          403,
          "Please complete your profile before accessing this resource."
        );
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(req.user!.role)) {
        throw new ApiError(
          403,
          "You do not have permission to access this resource."
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export const requireCompletedProfile = authorize();
export const requireAdmin = authorize("admin");
export const requireBusiness = authorize("business");
export const requireReceivingOrganization = authorize("receiving_organization");
