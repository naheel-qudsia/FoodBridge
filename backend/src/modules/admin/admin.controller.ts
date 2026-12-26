import type { NextFunction, Request, Response } from "express";

import type { AccountStatus } from "../../types/common.types";
import { sendSuccess } from "../../utils/api-response";
import { adminService } from "./admin.service";

export const adminController = {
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
        req.body.accountStatus as AccountStatus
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
};