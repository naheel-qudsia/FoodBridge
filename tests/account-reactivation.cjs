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
  let status='deactivated', role='business', calls=[];
  const row={id:2,full_name:'Example',email:'example@test.invalid',role:'business',account_status:'active',profile_name:'Bakery',password_hash:'secret'};
  const {adminRepository}=load(base+'admin.repository.ts',{'../../config/database':{query:async(sql,params)=>{
    calls.push({sql,params});
    if(sql.includes('WITH changed')) { if(params[0]!==2||role==='admin'||status!=='deactivated')return {rows:[]}; status='active';return {rows:[{...row,status_reason:params[1]}]}; }
    return {rows:params[0]===2&&role!=='admin'?[{account_status:status}]:[]};
  }}});
  const {adminService}=load(base+'admin.service.ts',{'./admin.repository':{adminRepository},'../../utils/api-error':{ApiError}});
  const {adminController}=load(base+'admin.controller.ts',{'./admin.service':{adminService},'../../utils/api-response':{sendSuccess:(_res,data,status,message)=>({data,status,message})}});
  const headers={}; const res={set:(k,v)=>headers[k]=v}; const next=e=>{throw e};
  const out=await adminController.reactivateAccount({params:{id:'2'},body:{reason:' verified '}},res,next);
  assert.equal(out.status,200); assert.equal(out.data.accountStatus,'active'); assert.equal(out.data.statusReason,'verified'); assert.equal(out.data.profile.name,'Bakery'); assert.ok(!JSON.stringify(out).includes('secret')); assert.equal(headers['Cache-Control'],'no-store');
  assert.deepEqual(calls[0].params,[2,'verified']); assert.match(calls[0].sql,/WHERE id = \$1 AND role <> 'admin' AND account_status = 'deactivated'/);
  await assert.rejects(()=>adminService.reactivateAccount(2,undefined),{statusCode:409});
  status='pending'; await assert.rejects(()=>adminService.reactivateAccount(2,undefined),{statusCode:409});
  await assert.rejects(()=>adminService.reactivateAccount(99,undefined),{statusCode:404});
  role='admin'; await assert.rejects(()=>adminService.reactivateAccount(2,undefined),{statusCode:404});
  const n=calls.length;
  await assert.rejects(()=>adminService.reactivateAccount(-1,undefined),{statusCode:400});
  await assert.rejects(()=>adminService.reactivateAccount(2,123),{statusCode:400});
  await assert.rejects(()=>adminService.reactivateAccount(2,'x'.repeat(501)),{statusCode:400});
  await assert.rejects(()=>adminController.reactivateAccount({params:{id:'2e0'}},res,next),{statusCode:400});
  assert.equal(calls.length,n);
  console.log('17 reactivation assertions passed (simulated database, not live SQL)');
})().catch(e=>{console.error(e);process.exitCode=1;});
