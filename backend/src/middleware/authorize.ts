import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../types/common.types";
import { ApiError } from "../utils/api-error";

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required."));
    }

    if (req.user.accountStatus === "deactivated") {
      return next(
        new ApiError(
          403,
          "Your account has been deactivated. Please contact the FoodBridge administrator."
        )
      );
    }

    if (!req.user.profileCompleted || req.user.role === "user") {
      return next(
        new ApiError(
          403,
          "Please complete your profile before accessing this resource."
        )
      );
    }

    if (req.user.accountStatus !== "active") {
      return next(
        new ApiError(
          403,
          "Your account is not active. Please contact the FoodBridge administrator."
        )
      );
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to access this resource.")
      );
    }

    return next();
  };
}
