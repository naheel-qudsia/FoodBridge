const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
function load(file, deps) {
  const m = new Module(file);
  m.require = name => { if (!Object.hasOwn(deps, name)) throw Error(name); return deps[name]; };
  m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, file);
  return m.exports;
}
(async () => {
  const base = 'backend/src/modules/admin/';
  const calls = [];
  const rows = ['active','pending','deactivated','pending'].map((account_status,i)=>({id:i+1,full_name:'Example',email:'example@test.invalid',role:i===3?'receiving_organization':'business',account_status,created_at:'2026-01-01',password_hash:'secret'}));
  const {adminRepository} = load(base+'admin.repository.ts', {'../../config/database':{query:async(sql,params)=>{calls.push({sql,params});return {rows:rows.filter(r=>!params.length||r.account_status===params[0])};}}});
  const {adminService} = load(base+'admin.service.ts', {'./admin.repository':{adminRepository},'../../utils/api-error':{ApiError:Error}});
  const {adminController} = load(base+'admin.controller.ts', {'./admin.service':{adminService},'../../utils/api-response':{sendSuccess:(res,data)=>({success:true,data})}});
  const headers={};
  const response=await adminController.listPendingAccounts({}, {set:(k,v)=>headers[k]=v}, e=>{throw e;});
  assert.deepEqual(calls[0].params,['pending']);
  assert.match(calls[0].sql,/WHERE u\.account_status = \$1/);
  assert.match(calls[0].sql,/ORDER BY u\.created_at DESC, u\.id DESC/);
  assert.deepEqual(response.data.map(r=>r.id),[2,4]);
  assert.ok(response.data.every(r=>r.accountStatus==='pending'));
  assert.ok(!JSON.stringify(response).includes('secret'));
  assert.equal(headers['Cache-Control'],'no-store');
  assert.equal((await adminService.listAccounts()).length,4);
  assert.deepEqual(calls[1].params,[]);
  assert.doesNotMatch(calls[1].sql,/WHERE u\.account_status/);
  rows.length=0;
  assert.deepEqual(await adminService.listAccounts('pending'),[]);
  console.log('11 pending account assertions passed (mock query, not live SQL)');
})().catch(e=>{console.error(e);process.exitCode=1;});
