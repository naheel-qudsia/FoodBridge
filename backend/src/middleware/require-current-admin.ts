import type { NextFunction, Request, Response } from "express";
import { usersRepository } from "../modules/users/users.repository";
import { ApiError } from "../utils/api-error";

// JWT claims may outlive a role or account-status change in the database.
export async function requireCurrentAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    if (!req.user || !Number.isSafeInteger(req.user.id) || req.user.id <= 0) {
      return next(new ApiError(401, "Authentication required."));
    }
    const current = await usersRepository.findById(req.user.id);
    if (!current) return next(new ApiError(401, "Account no longer exists."));
    if (current.role !== "admin" || current.account_status !== "active") {
      return next(new ApiError(403, "Active administrator access required."));
    }
    return next();
  } catch (error) {
    return next(error);
  }
}
