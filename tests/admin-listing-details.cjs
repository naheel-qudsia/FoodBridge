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
  const errors = load('backend/src/utils/api-error.ts');
  const validation = load(base+'listing-monitoring.validation.ts', {'../../utils/api-error':errors});
  assert.equal(validation.parseListingId('2147483647'),2147483647);
  const row = {listing_id:42,business_id:7,business_name:'Bakery',business_account_status:'deactivated',category_id:3,category_name:'Bread',food_name:'Buns',total_quantity:'12.30',reserved_quantity:'2.10',collected_quantity:'1.20',available_quantity:'9.00',unit_symbol:'kg',listing_status:'closed',collection_deadline:'2026-12-28',expiry_date:null,created_at:'2026-12-25',updated_at:'2026-12-26',city:'Sidon',description:'Fresh bread',food_condition:'good',storage_information:'dry',allergen_information:'wheat',pickup_address:'Main Street',pickup_instructions:null,unit_id:2,unit_name:'Kilogram',business_type:'bakery',deadline_passed:true,expiry_date_passed:false,password_hash:'secret'};
  let rows=[row], calls=[], failure;
  const repository=load(base+'listing-monitoring.repository.ts',{'../../config/database':{query:async(sql,params)=>{calls.push({sql,params});if(failure)throw failure;return {rows};}}});
  const monitoring=load(base+'listing-monitoring.service.ts',{'./listing-monitoring.repository':repository,'./listing-monitoring.validation':validation});
  const details=load(base+'listing-details.service.ts',{'../../utils/api-error':errors,'./listing-monitoring.repository':repository,'./listing-monitoring.service':monitoring,'./listing-monitoring.validation':validation});
  const {getMonitoredListingDetails:controller}=load(base+'listing-details.controller.ts',{'./listing-details.service':details,'../../utils/api-response':{sendSuccess:(_,data)=>({success:true,data})}});
  const headers={}; const res={set:(k,v)=>headers[k]=v}; const next=e=>{throw e;};
  for(const id of [undefined,null,0,'0','-1','1.5','2e1','2147483648',' 2','01','1 OR 1=1',['2']]) await assert.rejects(()=>controller({params:{id}},res,next),{statusCode:400});
  assert.equal(calls.length,0);
  const result=await controller({params:{id:'42'}},res,next);
  assert.deepEqual(calls[0].params,[42]);
  assert.match(calls[0].sql,/WHERE fl.listing_id = \$1/);
  assert.match(calls[0].sql,/JOIN businesses b ON b.business_id = fl.business_id/);
  assert.match(calls[0].sql,/JOIN users u ON u.user_id = b.user_id/);
  assert.match(calls[0].sql,/LOCALTIMESTAMP/);
  assert.match(calls[0].sql,/COALESCE\(fl.expiry_date < CURRENT_DATE, false\)/);
  assert.doesNotMatch(calls[0].sql,/\b(?:INSERT|UPDATE|DELETE|SELECT\s+\*)\b/i);
  assert.equal(headers['Cache-Control'],'no-store');
  assert.equal(result.data.status,'closed');
  assert.equal(result.data.availableQuantity,'9.00');
  assert.equal(result.data.businessAccountStatus,'deactivated');
  assert.equal(result.data.allergenInfo,'wheat');
  assert.equal(result.data.pickupInstructions,null);
  assert.equal(result.data.deadlinePassed,true);
  assert.equal(result.data.expiryDatePassed,false);
  assert.equal(result.data.expiryDate,null);
  assert.ok(!JSON.stringify(result).includes('secret'));
  for(const status of ['available','fully_reserved','completed','closed','expired']) {
    rows=[{...row,listing_status:status}]; assert.equal((await details.listingDetailsService.get('42')).status,status);
  }
  rows=[]; await assert.rejects(()=>controller({params:{id:'42'}},res,next),{statusCode:404});
  failure=new Error('db unavailable'); await assert.rejects(()=>controller({params:{id:'42'}},res,next),failure);
  const route=fs.readFileSync(base+'admin.routes.ts','utf8');
  assert.match(route,/adminRouter\.use\(authenticate, authorize\("admin"\)\)/);
  assert.match(route,/adminRouter\.get\("\/listings\/:id", requireCurrentAdmin, getMonitoredListingDetails\)/);
  console.log('Admin listing details tests passed (mock SQL, validation, mapping, route wiring).');
})().catch(e=>{console.error(e);process.exitCode=1;});
