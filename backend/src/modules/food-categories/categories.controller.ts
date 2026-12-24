import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { categoriesService } from "./categories.service";

export const categoriesController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const items = await categoriesService.listCategories();
      return sendSuccess(res, items);
    } catch (error) {
      return next(error);
    }
  },
};
