import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/api-response';
import { listingMonitoringService } from './listing-monitoring.service';

export async function listMonitoredListings(req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'no-store');
  try {
    return sendSuccess(res, await listingMonitoringService.list(req.query));
  } catch (error) {
    return next(error);
  }
}
