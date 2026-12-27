
import type { NextFunction, Request, Response } from "express";

import type { AccountStatus } from "../../types/common.types";
import { sendSuccess } from "../../utils/api-response";
import { adminService } from "./admin.service";

export const adminController = {
  // ==========================================
  // ACCOUNT MANAGEMENT
  // ==========================================
// ==========================================
// ADMIN DASHBOARD SUMMARY
// ==========================================

async getDashboardSummary(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const dashboard = await adminService.getDashboardSummary();

    return sendSuccess(res, dashboard);
  } catch (error) {
    return next(error);
  }
},


  async listAccounts(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const accounts = await adminService.listAccounts({
        role:
          typeof req.query.role === "string"
            ? req.query.role
            : undefined,

        status:
          typeof req.query.status === "string"
            ? req.query.status
            : undefined,

        search:
          typeof req.query.search === "string"
            ? req.query.search
            : undefined,
      });

      return sendSuccess(res, accounts);
    } catch (error) {
      return next(error);
    }
  },

  async getAccount(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const account = await adminService.getAccountById(
        Number(req.params.userId)
      );

      return sendSuccess(res, account);
    } catch (error) {
      return next(error);
    }
  },

  async updateAccountStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const updated = await adminService.updateAccountStatus(
        Number(req.params.userId),
        req.body.status as AccountStatus
      );

      return sendSuccess(
        res,
        updated,
        200,
        "Account status updated."
      );
    } catch (error) {
      return next(error);
    }
  },

  // ==========================================
  // FOOD LISTING MONITOR
  // ==========================================

  async listListings(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const listings = await adminService.listAllListings({
        status:
          typeof req.query.status === "string"
            ? req.query.status
            : undefined,

        search:
          typeof req.query.search === "string"
            ? req.query.search
            : undefined,
      });

      return sendSuccess(res, listings);
    } catch (error) {
      return next(error);
    }
  },

  // ==========================================
  // FOOD LISTING MODERATION
  // ==========================================

  async removeListing(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      await adminService.removeListing(
        Number(req.params.listingId)
      );

      return sendSuccess(
        res,
        { removed: true },
        200,
        "Listing closed successfully."
      );
    } catch (error) {
      return next(error);
    }
  },

  // ==========================================
  // READ-ONLY MESSAGE MONITORING
  // ==========================================

  async listMessages(
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const messages = await adminService.listAllMessages();

      return sendSuccess(res, messages);
    } catch (error) {
      return next(error);
    }
  },
};
