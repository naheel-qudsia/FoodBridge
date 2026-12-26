const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
function load(file, deps = {}) {
  const m = new Module(file);
  m.require = name => { if (!Object.hasOwn(deps, name)) throw Error(name); return deps[name]; };
  m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, file);
  return m.exports;
}
(async () => {
  const base = 'backend/src/modules/admin/';
  const {ApiError} = load('backend/src/utils/api-error.ts');
  const validation = load(base+'listing-monitoring.validation.ts', {'../../utils/api-error':{ApiError}});
  const {parseListingMonitoringFilters:parse} = validation;
  assert.equal(parse({}).limit,25);
  assert.equal(parse({limit:'100'}).limit,100);
  for (const input of [{limit:'101'},{limit:'0'},{limit:['2','3']},{cursor:'-1'},{businessId:'2e1'},{categoryId:'2147483648'},{status:'unknown'},{status:['available']},{search:{x:'a'}},{search:'a'.repeat(121)},{search:'a\0'},{sort:'random'}]) {
    assert.throws(()=>parse(input),{statusCode:400});
  }
  const row = {listing_id:8,business_id:4,business_name:'Bakery',business_account_status:'deactivated',category_id:3,category_name:'Bread',food_name:'Buns',total_quantity:'12.30',reserved_quantity:'2.10',collected_quantity:'1.20',available_quantity:'9.00',unit_symbol:'kg',listing_status:'closed',collection_deadline:'2026-12-28',expiry_date:null,created_at:'2026-12-25',updated_at:'2026-12-26',city:'Sidon',password_hash:'secret'};
  let rows=[row,{...row,listing_id:7}]; let calls=[]; let failure;
  const repository=load(base+'listing-monitoring.repository.ts',{'../../config/database':{query:async(sql,params)=>{calls.push({sql,params});if(failure)throw failure;return {rows};}}});
  const {listingMonitoringService:service}=load(base+'listing-monitoring.service.ts',{'./listing-monitoring.repository':repository,'./listing-monitoring.validation':validation});
  const {listMonitoredListings:controller}=load(base+'listing-monitoring.controller.ts',{'./listing-monitoring.service':{listingMonitoringService:service},'../../utils/api-response':{sendSuccess:(_,data)=>({success:true,data})}});
  const headers={}; const res={set:(k,v)=>headers[k]=v}; const next=e=>{throw e;};
  const search="x%' OR 1=1 --";
  const result=await controller({query:{status:'closed',businessId:'4',categoryId:'3',cursor:'10',limit:'1',search}},res,next);
  assert.deepEqual(calls[0].params,['closed',4,3,10,search,2]);
  assert.match(calls[0].sql,/JOIN businesses b ON b.business_id = fl.business_id/);
  assert.match(calls[0].sql,/JOIN users u ON u.user_id = b.user_id/);
  assert.match(calls[0].sql,/fl.listing_status = \$1/);
  assert.match(calls[0].sql,/fl.listing_id < \$4/);
  assert.match(calls[0].sql,/ORDER BY fl.listing_id DESC/);
  assert.match(calls[0].sql,/LIMIT \$6/);
  assert.ok(!calls[0].sql.includes(search));
  assert.doesNotMatch(calls[0].sql,/\b(?:INSERT|UPDATE|DELETE|SELECT\s+\*)\b/i);
  assert.equal(headers['Cache-Control'],'no-store');
  assert.deepEqual(result.data.pagination,{limit:1,hasMore:true,nextCursor:8});
  assert.equal(result.data.items[0].availableQuantity,'9.00');
  assert.equal(result.data.items[0].businessAccountStatus,'deactivated');
  assert.ok(!JSON.stringify(result).includes('secret'));
  rows=[]; assert.deepEqual(await service.list({}),{items:[],pagination:{limit:25,hasMore:false,nextCursor:null}});
  assert.deepEqual(calls[1].params,[26]);
  assert.doesNotMatch(calls[1].sql,/WHERE/);
  const count=calls.length; await assert.rejects(()=>service.list({limit:'0'}),{statusCode:400}); assert.equal(calls.length,count);
  failure=new Error('db unavailable'); await assert.rejects(()=>controller({query:{}},res,next),failure);
  const route=fs.readFileSync(base+'admin.routes.ts','utf8');
  assert.match(route,/adminRouter\.use\(authenticate, authorize\("admin"\)\)/);
  assert.match(route,/adminRouter\.get\("\/listings", requireCurrentAdmin, listMonitoredListings\)/);
  console.log('Admin listing monitoring tests passed (mock SQL and route wiring; not live database or HTTP).');
})().catch(e=>{console.error(e);process.exitCode=1;});
