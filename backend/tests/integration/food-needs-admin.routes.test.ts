import 'dotenv/config';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import app from '../../src/app';
import pool from '../../src/config/database';
import { signAccessToken } from '../../src/utils/tokens';
import type { UserRole } from '../../src/types/common.types';
import { randomUUID } from 'node:crypto';

test('food needs and admin authorization, validation and concurrent pledge', async () => {
 const server=app.listen(0); await once(server,'listening');
 const address=server.address(); assert.ok(address&&typeof address==='object');
 const base=`http://127.0.0.1:${address.port}/api`;
 const users:number[]=[], needs:number[]=[];
 async function fixture(role:UserRole){
  const email=`test-${randomUUID()}@example.invalid`;
  const r=await pool.query('INSERT INTO users(full_name,email,password_hash,role,profile_completed) VALUES($1,$2,$3,$4,true) RETURNING user_id',['Integration fixture',email,'not-a-login-hash',role]);
  const id=Number(r.rows[0].user_id);users.push(id);
  if(role==='business')await pool.query("INSERT INTO businesses(user_id,business_name,business_type,address) VALUES($1,'Test business','restaurant','Test')",[id]);
  if(role==='receiving_organization')await pool.query("INSERT INTO receiving_organizations(user_id,organization_name,organization_type,address) VALUES($1,'Test NGO','NGO','Test')",[id]);
  return {id,token:signAccessToken({id,email,role,accountStatus:'active',profileCompleted:true})};
 }
 function request(path:string,token?:string,method='GET',body?:unknown){return fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});}
 try{
  const ngo=await fixture('receiving_organization'),other=await fixture('receiving_organization'),a=await fixture('business'),b=await fixture('business'),admin=await fixture('admin');
  assert.equal((await request('/food-needs/mine')).status,401);
  assert.equal((await request('/food-needs/mine',a.token)).status,403);
  assert.equal((await request('/admin/accounts',ngo.token)).status,403);
  assert.equal((await request('/admin/messages/review',a.token,'POST',{requestId:1,reason:'Test review'})).status,403);
  assert.equal((await request('/admin/messages/review',admin.token,'POST',{requestId:1,reason:''})).status,400);
  assert.equal((await request('/admin/audit',admin.token)).status,200);
  const ids=(await pool.query('SELECT (SELECT min(category_id) FROM food_categories) AS category_id,(SELECT min(unit_id) FROM measurement_units) AS unit_id')).rows[0];
  const tomorrow=(await pool.query("SELECT (CURRENT_DATE+1)::text AS date")).rows[0].date;
  const target=(await pool.query('SELECT business_id FROM businesses WHERE user_id=$1',[a.id])).rows[0].business_id;
  const input={...ids,food_name:'Test rice',quantity:10,needed_by:tomorrow,target_business_id:null,notes:''};
  assert.equal((await request('/food-needs',ngo.token,'POST',{...input,quantity:0})).status,400);
  async function create(body:unknown){const r=await request('/food-needs',ngo.token,'POST',body);assert.equal(r.status,201,await r.clone().text());const id=Number((await r.json()).data.need_id);needs.push(id);return id;}
  const id=await create(input);const targeted=await create({...input,target_business_id:target});
  assert.equal((await request(`/food-needs/${id}/cancel`,other.token,'PATCH')).status,409);
  assert.equal((await request(`/food-needs/${targeted}/pledge`,b.token,'PATCH')).status,409);
  const competing=await Promise.all([request(`/food-needs/${id}/pledge`,a.token,'PATCH'),request(`/food-needs/${id}/pledge`,b.token,'PATCH')]);
  assert.deepEqual(competing.map(r=>r.status).sort(),[200,409]);
  assert.equal((await request(`/food-needs/${targeted}/cancel`,ngo.token,'PATCH')).status,200);
  assert.equal((await request(`/admin/accounts/${other.id}/status`,admin.token,'PATCH',{status:'deactivated',reason:'Integration test'})).status,200);
  assert.equal((await request('/food-needs/mine',other.token)).status,403);
 }finally{
  try{await pool.query('DELETE FROM admin_audit_events WHERE admin_user_id=ANY($1::int[])',[users]);await pool.query('DELETE FROM food_needs WHERE need_id=ANY($1::int[])',[needs]);await pool.query('DELETE FROM businesses WHERE user_id=ANY($1::int[])',[users]);await pool.query('DELETE FROM receiving_organizations WHERE user_id=ANY($1::int[])',[users]);await pool.query('DELETE FROM users WHERE user_id=ANY($1::int[])',[users]);}finally{server.close();await pool.end();}
 }
});
