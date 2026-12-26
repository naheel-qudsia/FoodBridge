import type { Request, Response, NextFunction } from 'express';
import { query } from '../../config/database';
import { sendSuccess } from '../../utils/api-response';

// One statement gives all counters a consistent PostgreSQL snapshot.
export async function getAdminDashboard(_req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'no-store');
  try {
    const result = await query<{ pending_accounts: string; partners: string; listings: string; available_listings: string; collected_requests: string }>(`
      SELECT
        (SELECT count(*) FROM users WHERE account_status = 'pending' AND role IN ('business','receiving_organization')) AS pending_accounts,
        (SELECT count(*) FROM users WHERE role IN ('business','receiving_organization')) AS partners,
        (SELECT count(*) FROM food_listings) AS listings,
        (SELECT count(*) FROM food_listings WHERE listing_status = 'available') AS available_listings,
        (SELECT count(*) FROM donation_requests WHERE request_status = 'collected') AS collected_requests
    `);
    const row = result.rows[0];
    return sendSuccess(res, { pendingAccounts: Number(row.pending_accounts), partners: Number(row.partners), listings: Number(row.listings), availableListings: Number(row.available_listings), collectedRequests: Number(row.collected_requests) });
  } catch (error) { return next(error); }
}
