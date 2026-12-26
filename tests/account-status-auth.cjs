const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
function load(file, deps = {}, transform = s => s) {
  const m = new Module(file);
  m.require = name => { if (!Object.hasOwn(deps, name)) throw Error(name); return deps[name]; };
  m._compile(ts.transpileModule(transform(fs.readFileSync(file,'utf8')), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
  return m.exports;
}
(async () => {
  const {ApiError}=load('backend/src/utils/api-error.ts');
  let user={id:12,full_name:'Partner',email:'partner@example.test',role:'business',account_status:'active',password_hash:'secret-hash',created_at:'2026-01-01'};
  let valid=true, tokenCalls=0, profileCalls=0;
  const {authService}=load('backend/src/modules/auth/auth.service.ts',{
    '../../utils/api-error':{ApiError},'../../utils/password':{verifyPassword:async()=>valid},'../../utils/tokens':{signAccessToken:payload=>{tokenCalls++; assert.equal(payload.accountStatus,'active');return 'token';}},'./auth.repository':{authRepository:{findByEmail:async()=>user}},
    '../businesses/businesses.repository':{businessesRepository:{findByUserId:async()=>{profileCalls++; return null;}}},'../receiving-organizations/receiving-organizations.repository':{receivingOrganizationsRepository:{findByUserId:async()=>null}}
  });
  const input={email:user.email,password:'example'};
  const original=user;
  for (const status of ['pending','deactivated','unknown']) {
    user={...original,account_status:status};
    valid=false;
    await assert.rejects(()=>authService.login(input),{statusCode:401,message:'Invalid email or password.'});
    valid=true;
    await assert.rejects(()=>authService.login(input),e=>e.statusCode===403 && e.details.code===(status==='pending'?'ACCOUNT_PENDING':'ACCOUNT_INACTIVE'));
  }
  assert.equal(tokenCalls,0); assert.equal(profileCalls,0);
  user=null;
  await assert.rejects(()=>authService.login(input),{statusCode:401});
  user=original;
  const session=await authService.login(input);
  assert.equal(session.accessToken,'token'); assert.equal(session.user.accountStatus,'active'); assert.equal(tokenCalls,1); assert.ok(!JSON.stringify(session).includes('secret-hash'));
  let current=original, claims={id:12,role:'business',accountStatus:'active'}, dbError=null;
  const {authenticate}=load('backend/src/middleware/authenticate.ts',{'../utils/api-error':{ApiError},'../utils/tokens':{verifyAccessToken:()=>claims},'../modules/users/users.repository':{usersRepository:{findById:async()=>{if(dbError)throw dbError;return current;}}}});
  const authenticateOnce=async(headers={authorization:'Bearer test'})=>{const req={headers};const error=await authenticate(req,{},e=>e);return {req,error};};
  assert.equal((await authenticateOnce()).req.user.id,12);
  for(const status of ['pending','deactivated','unknown']) {current={...original,account_status:status};const out=await authenticateOnce();assert.equal(out.error.statusCode,403);assert.equal(out.error.details.code,'ACCOUNT_INACTIVE');assert.equal(out.req.user,undefined);}
  current={...original,role:'admin'}; assert.equal((await authenticateOnce()).error.details.code,'SESSION_PERMISSIONS_CHANGED');
  current=null;assert.equal((await authenticateOnce()).error.statusCode,401);
  current=original;claims={...claims,accountStatus:'pending'};assert.equal((await authenticateOnce()).error.statusCode,403);
  claims={...claims,accountStatus:'active'};dbError=new Error('database unavailable');assert.equal((await authenticateOnce()).error,dbError);
  assert.equal((await authenticateOnce({})).error.statusCode,401);
  // Exercise the actual client using simulated fetch responses.
  const client=load('src/lib/api/client.ts',{},s=>s.replaceAll('import.meta.env.VITE_API_URL','"http://localhost:4000"').replaceAll('import.meta.env.VITE_USE_MOCK','"false"'));
  let notices=[]; const unsub=client.subscribeSessionInvalidation(m=>notices.push(m));
  const nativeFetch=global.fetch;
  try {
    const response=(status,code)=>new Response(JSON.stringify({message:'Denied',details:{code}}),{status});
    client.setAccessToken('a');global.fetch=async()=>response(403,'OTHER');await assert.rejects(()=>client.apiRequest('/admin/accounts'));assert.equal(notices.length,0);
    global.fetch=async()=>response(403,'ACCOUNT_INACTIVE');await assert.rejects(()=>client.apiRequest('/users/me'));assert.deepEqual(notices,['Denied']);
    global.fetch=async(_url,init)=>{assert.equal(init.headers.has('Authorization'),false);return response(401);};await assert.rejects(()=>client.apiRequest('/users/me'));assert.equal(notices.length,1);
    client.setAccessToken('old');global.fetch=async()=>{client.setAccessToken('new');return response(401);};await assert.rejects(()=>client.apiRequest('/users/me'));assert.equal(notices.length,1);
    global.fetch=async()=>response(401);await assert.rejects(()=>client.apiRequest('/auth/login'));assert.equal(notices.length,1);
    await assert.rejects(()=>client.apiRequest('/users/me'));assert.equal(notices.length,2);
  } finally { global.fetch=nativeFetch;unsub(); }
  console.log('Account status login, middleware and client session tests passed (simulated dependencies)');
})().catch(e=>{console.error(e);process.exitCode=1;});
