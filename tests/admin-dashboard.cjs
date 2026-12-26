const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const Module=require('node:module');
const file='backend/src/modules/admin/dashboard.controller.ts';
const m=new Module(file);let sql='';let failure=false;
m.require=(name)=>{if(name==='../../config/database')return {query:async(s)=>{sql=s;if(failure)throw new Error('database down');return {rows:[{pending_accounts:'2',partners:'8',listings:'12',available_listings:'5',collected_requests:'3'}]}}};if(name==='../../utils/api-response')return {sendSuccess:(_res,data)=>data};throw Error(name)};
m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
(async()=>{let cache;const res={set:(k,v)=>{if(k==='Cache-Control')cache=v}};const data=await m.exports.getAdminDashboard({},res,e=>{throw e});assert.deepEqual(data,{pendingAccounts:2,partners:8,listings:12,availableListings:5,collectedRequests:3});assert.equal(cache,'no-store');assert.match(sql,/request_status = 'collected'/);assert.match(sql,/listing_status = 'available'/);assert.match(sql,/role IN \('business','receiving_organization'\)/);failure=true;let caught;await m.exports.getAdminDashboard({},res,e=>{caught=e});assert.equal(caught.message,'database down');assert.match(fs.readFileSync('backend/src/modules/admin/admin.routes.ts','utf8'),/get\("\/dashboard", requireCurrentAdmin, getAdminDashboard\)/);console.log('Admin dashboard mocked controller checks passed');})().catch(e=>{console.error(e);process.exitCode=1});
