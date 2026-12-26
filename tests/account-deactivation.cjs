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
  const base='backend/src/modules/admin/';
  const {ApiError}=load('backend/src/utils/api-error.ts');
  let status='active', role='business', calls=[];
  const row={id:2,full_name:'Example',email:'example@test.invalid',role:'business',account_status:'deactivated',profile_name:'Bakery',password_hash:'secret'};
  const {adminRepository}=load(base+'admin.repository.ts',{'../../config/database':{query:async(sql,params)=>{
    calls.push({sql,params});
    if(sql.includes('WITH changed')) { if(params[0]!==2||role==='admin'||!['active','pending'].includes(status))return {rows:[]}; status='deactivated';return {rows:[{...row,status_reason:params[1]}]}; }
    return {rows:params[0]===2&&role!=='admin'?[{account_status:status}]:[]};
  }}});
  const {adminService}=load(base+'admin.service.ts',{'./admin.repository':{adminRepository},'../../utils/api-error':{ApiError}});
  const {adminController}=load(base+'admin.controller.ts',{'./admin.service':{adminService},'../../utils/api-response':{sendSuccess:(_res,data,status,message)=>({data,status,message})}});
  const headers={}; const res={set:(k,v)=>headers[k]=v}; const next=e=>{throw e};
  const out=await adminController.deactivateAccount({params:{id:'2'},body:{reason:' verified '}},res,next);
  assert.equal(out.status,200); assert.equal(out.data.accountStatus,'deactivated'); assert.equal(out.data.statusReason,'verified'); assert.equal(out.data.profile.name,'Bakery'); assert.ok(!JSON.stringify(out).includes('secret')); assert.equal(headers['Cache-Control'],'no-store');
  assert.deepEqual(calls[0].params,[2,'verified']); assert.match(calls[0].sql,/WHERE id = \$1 AND role <> 'admin' AND account_status IN \('active', 'pending'\)/);
  await assert.rejects(()=>adminService.deactivateAccount(2,undefined),{statusCode:409});
  status='pending'; assert.equal((await adminService.deactivateAccount(2,undefined)).accountStatus,'deactivated');
  await assert.rejects(()=>adminService.deactivateAccount(99,undefined),{statusCode:404});
  role='admin'; await assert.rejects(()=>adminService.deactivateAccount(2,undefined),{statusCode:404});
  const n=calls.length;
  await assert.rejects(()=>adminService.deactivateAccount(-1,undefined),{statusCode:400});
  await assert.rejects(()=>adminService.deactivateAccount(2,123),{statusCode:400});
  await assert.rejects(()=>adminService.deactivateAccount(2,'x'.repeat(501)),{statusCode:400});
  await assert.rejects(()=>adminController.deactivateAccount({params:{id:'2e0'}},res,next),{statusCode:400});
  assert.equal(calls.length,n);
  let current = {id:2,email:'example@test.invalid',role:'business',account_status:'active'};
  const {authenticate}=load('backend/src/middleware/authenticate.ts', {'../utils/api-error':{ApiError},'../utils/tokens':{verifyAccessToken:()=>({id:2,role:'business',accountStatus:'active'})},'../modules/users/users.repository':{usersRepository:{findById:async()=>current}}});
  const req={headers:{authorization:'Bearer test'}};
  assert.equal(await authenticate(req,{},e=>e?.statusCode),undefined);
  assert.equal(req.user.accountStatus,'active');
  current.account_status='deactivated';
  assert.equal(await authenticate(req,{},e=>e?.statusCode),403);
  current=null;
  assert.equal(await authenticate(req,{},e=>e?.statusCode),401);
  console.log('21 deactivation and authorization assertions passed (simulated database, not live SQL)');
})().catch(e=>{console.error(e);process.exitCode=1;});
