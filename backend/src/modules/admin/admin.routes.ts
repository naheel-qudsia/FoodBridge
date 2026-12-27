<<<<<<< ours
import { Router } from "express";

import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { adminController } from "./admin.controller";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize("admin"));

// Dashboard
adminRouter.get(
  "/dashboard-summary",
  adminController.getDashboardSummary
);

// Accounts
adminRouter.get("/accounts", adminController.listAccounts);
adminRouter.get("/accounts/:userId", adminController.getAccount);

adminRouter.patch(
  "/accounts/:userId/status",
  adminController.updateAccountStatus
);

// Food listings
adminRouter.get("/listings", adminController.listListings);

adminRouter.delete(
  "/listings/:listingId",
  adminController.removeListing
);

// Read-only messages
adminRouter.get("/messages", adminController.listMessages);
=======
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/authorize';
import { query, withTransaction } from '../../config/database';
import { ApiError } from '../../utils/api-error';
import { z } from 'zod';
export const adminRouter=Router();
adminRouter.use(authenticate,requireAdmin);
adminRouter.get('/overview',async(_req,res)=>{const r=await query(`SELECT (SELECT count(*)::int FROM users) AS accounts,(SELECT count(*)::int FROM users WHERE account_status='pending') AS pending,(SELECT count(*)::int FROM food_listings) AS listings,(SELECT count(*)::int FROM donation_requests) AS requests,(SELECT count(*)::int FROM food_needs) AS food_needs`);res.json({success:true,data:r.rows[0]});});
adminRouter.get('/accounts',async(req,res)=>{const p=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),status:z.enum(['active','pending','deactivated']).optional()}).safeParse(req.query);if(!p.success)throw new ApiError(400,'Invalid filter.');const r=await query(`SELECT user_id,full_name,email,role,account_status,profile_completed,created_at FROM users WHERE ($1::text IS NULL OR account_status=$1) ORDER BY user_id DESC LIMIT 51 OFFSET $2`,[p.data.status??null,(p.data.page-1)*50]);res.json({success:true,data:{accounts:r.rows.slice(0,50),hasMore:r.rows.length>50}});});
const reviewReason = z.string().trim().min(5).max(500);
adminRouter.patch('/accounts/:id/status',async(req,res)=>{
 const p=z.object({id:z.coerce.number().int().positive().max(2147483647),status:z.enum(['active','deactivated']),reason:reviewReason}).safeParse({id:req.params.id,status:req.body?.status,reason:req.body?.reason});
 if(!p.success)throw new ApiError(400,'Invalid account, status or reason.');
 const account=await withTransaction(async client=>{
  const r=await client.query(`UPDATE users SET account_status=$2,updated_at=now() WHERE user_id=$1 AND role<>'admin' RETURNING user_id,account_status`,[p.data.id,p.data.status]);
  if(!r.rowCount)throw new ApiError(404,'Manageable account not found.');
  await client.query(`INSERT INTO admin_audit_events(admin_user_id,action,target,reason) VALUES($1,'account_status_change',$2,$3)`,[req.user!.id,`${p.data.id}:${p.data.status}`,p.data.reason]);
  return r.rows[0];
 });res.json({success:true,data:account});
});
// Moderation is deliberately scoped to one donation request, with an auditable reason.
adminRouter.post('/messages/review',async(req,res)=>{
 const p=z.object({requestId:z.number().int().positive().max(2147483647),page:z.number().int().min(1).max(100000).default(1),reason:reviewReason}).strict().safeParse(req.body);
 if(!p.success)throw new ApiError(400,'Provide a valid request ID and moderation reason.');
 const result=await withTransaction(async client=>{
  const exists=await client.query('SELECT 1 FROM donation_requests WHERE request_id=$1',[p.data.requestId]);
  if(!exists.rowCount)throw new ApiError(404,'Donation request not found.');
  const r=await client.query(`SELECT m.message_id,m.sender_user_id,u.full_name AS sender_name,m.message_content,m.sent_at FROM messages m JOIN users u ON u.user_id=m.sender_user_id WHERE m.request_id=$1 AND m.is_deleted=FALSE ORDER BY m.sent_at DESC,m.message_id DESC LIMIT 51 OFFSET $2`,[p.data.requestId,(p.data.page-1)*50]);
  await client.query(`INSERT INTO admin_audit_events(admin_user_id,action,target,reason) VALUES($1,'message_review',$2,$3)`,[req.user!.id,String(p.data.requestId),p.data.reason]);
  return {messages:r.rows.slice(0,50),hasMore:r.rows.length>50};
 });res.set('Cache-Control','no-store').json({success:true,data:result});
});
adminRouter.get('/audit',async(req,res)=>{
 const p=z.object({page:z.coerce.number().int().min(1).max(100000).default(1)}).safeParse(req.query);
 if(!p.success)throw new ApiError(400,'Invalid page.');
 const r=await query(`SELECT event_id,admin_user_id,action,target,reason,created_at FROM admin_audit_events ORDER BY event_id DESC LIMIT 51 OFFSET $1`,[(p.data.page-1)*50]);
 res.set('Cache-Control','no-store').json({success:true,data:{events:r.rows.slice(0,50),hasMore:r.rows.length>50}});
});
>>>>>>> theirs
