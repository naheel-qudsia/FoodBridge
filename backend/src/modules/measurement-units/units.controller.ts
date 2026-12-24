import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { unitsService } from "./units.service";

export const unitsController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const items = await unitsService.listUnits();
      return sendSuccess(res, items);
    } catch (error) {
      return next(error);
    }
  },
};
