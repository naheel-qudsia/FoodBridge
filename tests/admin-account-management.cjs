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
  const {accountSummary, visiblePages} = load('src/features/admin/account-management.ts');
  assert.deepEqual(accountSummary([]),{total:0,pending:0,active:0,deactivated:0});
  assert.deepEqual(accountSummary([{accountStatus:'active'},{accountStatus:'pending'},{accountStatus:'deactivated'},{accountStatus:'active'}]),{total:4,pending:1,active:2,deactivated:1});
  assert.deepEqual(visiblePages(1,1),[1]);
  assert.deepEqual(visiblePages(1,100),[1,2,3,4,5]);
  assert.deepEqual(visiblePages(50,100),[48,49,50,51,52]);
  assert.deepEqual(visiblePages(100,100),[96,97,98,99,100]);
  const base='backend/src/modules/admin/';
  const {ApiError}=load('backend/src/utils/api-error.ts');
  let status='pending', calls=[];
  const row={id:2,full_name:'Example',email:'example@test.invalid',role:'business',account_status:'active',profile_name:'Bakery',password_hash:'secret'};
  const {adminRepository}=load(base+'admin.repository.ts',{'../../config/database':{query:async(sql,params)=>{
    calls.push({sql,params});
    if(sql.includes('WITH changed')) { if(params[0]!==2||status!=='pending')return {rows:[]}; status='active';return {rows:[{...row,status_reason:params[2]}]}; }
    return {rows:params[0]===2?[{account_status:status}]:[]};
  }}});
  const {adminService}=load(base+'admin.service.ts',{'./admin.repository':{adminRepository},'../../utils/api-error':{ApiError}});
  const result=await adminService.updateAccountStatus(2,'active',' verified ');
  assert.equal(result.accountStatus,'active');
  assert.equal(result.profile.name,'Bakery');
  assert.equal(result.statusReason,'verified');
  assert.ok(!JSON.stringify(result).includes('secret'));
  assert.match(calls[0].sql,/role <> 'admin' AND account_status = 'pending'/);
  assert.deepEqual(calls[0].params,[2,'active','verified']);
  assert.equal(calls.length,1);
  await assert.rejects(()=>adminService.updateAccountStatus(2,'active'),{statusCode:409});
  status='deactivated'; await assert.rejects(()=>adminService.updateAccountStatus(2,'active'),{statusCode:409});
  await assert.rejects(()=>adminService.updateAccountStatus(99,'active'),{statusCode:404});
  const n=calls.length;
  await assert.rejects(()=>adminService.updateAccountStatus(2,'pending'),{statusCode:400});
  await assert.rejects(()=>adminService.updateAccountStatus(NaN,'active'),{statusCode:400});
  await assert.rejects(()=>adminService.updateAccountStatus(2,'active',123),{statusCode:400});
  await assert.rejects(()=>adminService.updateAccountStatus(2,'active','x'.repeat(501)),{statusCode:400});
  assert.equal(calls.length,n);
  // Live login must return profile information from the authenticated database record.
  const user={id:41,full_name:'Real Admin',email:'admin@test.invalid',role:'admin',account_status:'active',password_hash:'hash',created_at:'2026-01-01'};
  const {authService}=load('backend/src/modules/auth/auth.service.ts',{
    '../../utils/api-error':{ApiError},'../../utils/password':{verifyPassword:async()=>true},'../../utils/tokens':{signAccessToken:()=> 'token'},'./auth.repository':{authRepository:{findByEmail:async()=>user}},
    '../businesses/businesses.repository':{businessesRepository:{findByUserId:async()=>null}},'../receiving-organizations/receiving-organizations.repository':{receivingOrganizationsRepository:{findByUserId:async()=>null}}
  });
  const session=await authService.login({email:user.email,password:'example'});
  assert.equal(session.user.id,41);
  assert.deepEqual(session.user.profile,{name:'Real Admin',type:'admin',phone:'',address:'',city:'',country:''});
  assert.ok(!JSON.stringify(session).includes('password_hash'));
  console.log('24 management assertions passed (pure logic and simulated repositories)');
})().catch(e=>{console.error(e);process.exitCode=1;});
