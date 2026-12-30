import test from 'node:test';
import assert from 'node:assert/strict';
import * as Shell from '../../game/moon-shells.mjs';
import * as Event from '../../game/kyubi-shell-event.mjs';
import {settleKyubiRewards} from '../../game/kyubi-shell-rewards.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
import {grantItem,countItem} from '../../game/inventory.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
const ids=Object.keys(Shell.MOON_SHELLS),old='kyubi-shell-reward-1',v={hp:20,mp:5,items:0};
test('the new permanent first reward is a reusable bell even with a full consumable bag',()=>{
 const full=grantItem(v,'spiritWater',99),r=settleKyubiRewards([ids[0]],true,full,equipmentEmpty());
 assert.ok(r.handled.includes(Shell.TIDE_BELL_ID));assert.ok(!r.handled.includes(old));
 assert.equal(r.vitals,full);assert.equal(countItem(r.vitals,'bag','spiritWater'),99);
 assert.match(r.notices.map(p=>p[1]).join(' '),/潮音の鈴を手に入れた/);
 assert.ok(Event.validKyubiProgress(r.handled,true));
});
test('previous spirit water reward is preserved and the bell can be obtained once after upgrade',()=>{
 const e=equipmentEmpty(),prior=[ids[0],Event.KYUBI_REUNION_ID,old],water=grantItem(v,'spiritWater',1);
 assert.ok(Event.validKyubiProgress(prior,true));const r=settleKyubiRewards(prior,true,water,e);
 assert.ok(r.handled.includes(old));assert.ok(r.handled.includes(Shell.TIDE_BELL_ID));assert.equal(r.vitals,water);
 const again=settleKyubiRewards(r.handled,true,r.vitals,r.equipment);
 assert.deepEqual(again.handled,r.handled);assert.equal(again.vitals,water);assert.ok(!again.notices.some(p=>p[1].includes('手に入れた')));
 const state=checkpoint('tenyo',{x:0,z:10},2);state.handled.push(...r.handled);
 const bytes={},storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};
 assert.ok(writeSuspend(storage,state));assert.ok(loadSuspend(storage).handled.includes(Shell.TIDE_BELL_ID));
});
test('ring only checks uncollected shells in the same zone, falls silent beyond range, and never consumes the item',()=>{
 const p=Shell.MOON_SHELLS[ids[1]],handled=[...ids.filter(id=>id!==ids[1]),Shell.TIDE_BELL_ID];
 assert.equal(Shell.tideBellSignal(handled,'world',p),true);
 assert.equal(Shell.tideBellSignal(handled,'world',{x:p.x+Shell.TIDE_BELL_RANGE+.01,z:p.z}),false);
 assert.equal(Shell.tideBellSignal(handled,'tenyo',p),false);
 assert.equal(Shell.tideBellSignal([...handled,ids[1]],'world',p),false);
 assert.equal(Shell.tideBellSignal([ids[0]],'world',p),false);
 assert.equal(Shell.tideBellSignal(handled,'world',p),true);
 assert.equal(handled.length,ids.length);
});
