const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const file = 'src/features/admin/account-status-actions.ts';
const m = new Module(file);
m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, file);
const {allowedAccountActions, assertAllowedAction, actionCopy, validateStatusReason} = m.exports;
for (const role of ['business','receiving_organization']) {
  assert.deepEqual(allowedAccountActions({role,accountStatus:'pending'}),['approve','deactivate']);
  assert.deepEqual(allowedAccountActions({role,accountStatus:'active'}),['deactivate']);
  assert.deepEqual(allowedAccountActions({role,accountStatus:'deactivated'}),['reactivate']);
}
for (const accountStatus of ['pending','active','deactivated']) assert.deepEqual(allowedAccountActions({role:'admin',accountStatus}),[]);
assert.throws(()=>assertAllowedAction(undefined,'approve'));
assert.throws(()=>assertAllowedAction({role:'business',accountStatus:'active'},'approve'));
assert.throws(()=>assertAllowedAction({role:'business',accountStatus:'pending'},'reactivate'));
assert.throws(()=>assertAllowedAction({role:'admin',accountStatus:'active'},'deactivate'));
assert.doesNotThrow(()=>assertAllowedAction({role:'business',accountStatus:'deactivated'},'reactivate'));
assert.equal(validateStatusReason('  '),undefined);
assert.equal(validateStatusReason('  verified  '),'verified');
assert.equal(validateStatusReason('x'.repeat(500)).length,500);
assert.throws(()=>validateStatusReason('x'.repeat(501)));
assert.equal(actionCopy.approve.nextStatus,'active');
assert.equal(actionCopy.reactivate.nextStatus,'active');
assert.equal(actionCopy.deactivate.nextStatus,'deactivated');
assert.match(actionCopy.deactivate.description,/not automatically cancelled/);
assert.match(actionCopy.reactivate.description,/tokens may become usable again/);
console.log('23 account status action assertions passed');
