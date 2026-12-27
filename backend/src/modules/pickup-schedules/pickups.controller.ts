import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response";
import { pickupsService } from "./pickups.service";

export const pickupsController = {
  async listMine(req: Request, res: Response, next: NextFunction) {
    try {
      const schedules = await pickupsService.listMySchedules(req.user!.id);
      return sendSuccess(res, schedules);
    } catch (error) {
      return next(error);
    }
  },

  async listUnscheduledNotCollected(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const exceptions =
        await pickupsService.listUnscheduledNotCollectedForUser(
          req.user!.id
        );
      return sendSuccess(res, exceptions);
    } catch (error) {
      return next(error);
    }
  },

  async listSchedulable(req: Request, res: Response, next: NextFunction) {
    try {
      const requests = await pickupsService.listSchedulableRequests(
        req.user!.id
      );
      return sendSuccess(res, requests);
    } catch (error) {
      return next(error);
    }
  },

  async getByRequestId(req: Request, res: Response, next: NextFunction) {
    try {
      const schedule = await pickupsService.getByRequestId(
        Number(req.params.requestId),
        req.user!.id
      );
      return sendSuccess(res, schedule);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await pickupsService.createSchedule(
        req.user!.id,
        req.body
      );
      return sendSuccess(res, created, 201, "Pickup schedule created.");
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await pickupsService.updateSchedule(
        Number(req.params.id),
        req.user!.id,
        req.body
      );
      return sendSuccess(res, updated, 200, "Pickup schedule updated.");
    } catch (error) {
      return next(error);
    }
  },
};

