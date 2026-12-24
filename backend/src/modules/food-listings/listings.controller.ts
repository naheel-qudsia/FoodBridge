import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { listingsService } from "./listings.service";

export const listingsController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const items = await listingsService.listListings();
      return sendSuccess(res, items);
    } catch (error) {
      return next(error);
    }
  },

  async listMine(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await listingsService.listMyListings(req.user!.id);
      return sendSuccess(res, items);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await listingsService.createListing(req.user!.id, req.body);
      return sendSuccess(res, created, 201, "Listing created.");
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await listingsService.updateListing(
        Number(req.params.id),
        req.user!.id,
        req.body
      );
      return sendSuccess(res, updated, 200, "Listing updated.");
    } catch (error) {
      return next(error);
    }
  },

  async close(req: Request, res: Response, next: NextFunction) {
    try {
      await listingsService.closeListing(Number(req.params.id), req.user!.id);
      return sendSuccess(res, { closed: true }, 200, "Listing closed.");
    } catch (error) {
      return next(error);
    }
  },
};
