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
  const calls = [];
  const row = {id:2,full_name:'Example',email:'example@test.invalid',role:'business',account_status:'pending',status_reason:null,created_at:'2026-01-01',profile_name:'Bakery',profile_type:'bakery',phone:'123',address:'Example address',city:'Sidon',country:'Lebanon',password_hash:'secret',refresh_token:'secret-token'};
  let failure;
  const {adminRepository}=load(base+'admin.repository.ts',{'../../config/database':{query:async(sql,params)=>{calls.push({sql,params});if(failure)throw failure;return {rows:params[0]===2?[row]:[]};}}});
  const {adminService}=load(base+'admin.service.ts',{'./admin.repository':{adminRepository},'../../utils/api-error':{ApiError}});
  const {adminController}=load(base+'admin.controller.ts',{'./admin.service':{adminService},'../../utils/api-response':{sendSuccess:(_,data)=>({success:true,data})}});
  const headers={}; const res={set:(k,v)=>headers[k]=v}; const next=e=>{throw e;};
  const result=await adminController.getAccountDetails({params:{id:'2'}},res,next);
  assert.deepEqual(calls[0].params,[2]);
  assert.match(calls[0].sql,/WHERE u\.id = \$1/);
  assert.doesNotMatch(calls[0].sql,/password_hash|refresh_token|SELECT\s+\*/i);
  assert.equal(result.data.id,2);
  assert.equal(result.data.accountStatus,'pending');
  assert.deepEqual(result.data.profile,{name:'Bakery',type:'bakery',phone:'123',address:'Example address',city:'Sidon',country:'Lebanon'});
  assert.ok(!JSON.stringify(result).includes('secret'));
  assert.equal(headers['Cache-Control'],'no-store');
  await assert.rejects(()=>adminService.getAccountDetails(99),{statusCode:404});
  const count=calls.length;
  for(const id of ['0','-1','1.2','2e0','2 OR 1=1','2147483648','9007199254740992']) await assert.rejects(()=>adminController.getAccountDetails({params:{id}},res,next),{statusCode:400});
  assert.equal(calls.length,count);
  row.role='admin'; row.account_status='active'; assert.equal((await adminService.getAccountDetails(2)).role,'admin');
  row.account_status='deactivated'; assert.equal((await adminService.getAccountDetails(2)).accountStatus,'deactivated');
  failure=new Error('database failed'); await assert.rejects(()=>adminController.getAccountDetails({params:{id:'2'}},res,next),failure);
  console.log('20 account details assertions passed (simulated database, not live SQL)');
})().catch(e=>{console.error(e);process.exitCode=1;});
