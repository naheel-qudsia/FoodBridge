const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
function load(path, deps={}) {
  const m = new Module(path); const original = m.require.bind(m);
  m.require = name => Object.hasOwn(deps,name) ? deps[name] : original(name);
  m._compile(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,path);
  return m.exports;
}
const base='src/features/food-listings/';
const {listingPresentation:p}=load(base+'listing-presentation.ts',{'./browse.utils':load(base+'browse.utils.ts')});
const now=Date.parse('2026-12-24T12:00:00Z');
const item={status:'available',totalQuantity:20,reservedQuantity:3,collectedQuantity:2,collectionDeadline:'2026-12-24T13:00:00Z',expiryDate:'2026-12-25'};
assert.equal(p(item,now).remaining,15);
assert.equal(p(item,now).requestable,true);
assert.equal(p(item,now).urgent,true);
assert.equal(p({...item,collectionDeadline:'2026-12-24T16:00:00Z'},now).urgent,false);
assert.equal(p({...item,collectionDeadline:'2026-12-24T12:00:00Z'},now).status,'expired');
assert.equal(p({...item,expiryDate:'2026-12-20'},now).status,'expired');
assert.equal(p({...item,expiryDate:'invalid'},now).status,'unavailable');
assert.equal(p({...item,reservedQuantity:18},now).status,'fully_reserved');
assert.equal(p({...item,status:'closed'},now).requestable,false);
assert.equal(p({...item,status:'completed'},now).status,'completed');
assert.equal(p({...item,reservedQuantity:25},now).remaining,0);
console.log('11 listing presentation assertions passed');
