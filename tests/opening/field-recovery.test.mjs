import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldRecovery} from '../../game/field-recovery.mjs';
const hero={hp:42,spellPower:10};
test('field healing uses the existing combat amounts and only its own cost',()=>{
 const v={hp:2,mp:5,items:1};
 assert.deepEqual(fieldRecovery('items',hero,v),{hp:27,mp:5,items:0});
 assert.deepEqual(fieldRecovery('magic',hero,v),{hp:15,mp:0,items:1});
 assert.equal(fieldRecovery('magic',{...hero,spellPower:18},v).hp,19);
 assert.deepEqual(v,{hp:2,mp:5,items:1});
});
test('field use is capped and does not spend resources at full health or when unavailable',()=>{
 assert.deepEqual(fieldRecovery('items',hero,{hp:40,mp:5,items:1}),{hp:42,mp:5,items:0});
 assert.equal(fieldRecovery('items',hero,{hp:42,mp:5,items:1}),null);
 assert.equal(fieldRecovery('magic',hero,{hp:42,mp:5,items:1}),null);
 assert.equal(fieldRecovery('items',hero,{hp:10,mp:5,items:0}),null);
 assert.equal(fieldRecovery('magic',hero,{hp:10,mp:4,items:1}),null);
});
