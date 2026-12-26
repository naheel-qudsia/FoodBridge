import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/api-response';
import { listingDetailsService } from './listing-details.service';

export async function getMonitoredListingDetails(req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'no-store');
  try {
    return sendSuccess(res, await listingDetailsService.get(req.params.id));
  } catch (error) {
    return next(error);
  }
}
