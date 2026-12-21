import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { authService } from "./auth.service";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      return sendSuccess(res, result, 200, "Signed in.");
    } catch (error) {
      return next(error);
    }
  },

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);
      const accountLabel =
        result.user.role === "R" ? "Business" : "Receiving organization";

      return sendSuccess(
        res,
        result,
        201,
        `${accountLabel} account created successfully. Awaiting admin approval.`
      );
    } catch (error) {
      return next(error);
    }
  },


  async logout(_req: Request, res: Response) {
    return sendSuccess(res, { loggedOut: true }, 200);
  },
};
