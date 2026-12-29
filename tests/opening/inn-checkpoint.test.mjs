import {test} from 'node:test';
import assert from 'node:assert/strict';
import {settleDefeat,innCheckpoint,LAKE_INN} from '../../game/inn-checkpoint.mjs';
import {INN_PRICE,restAtLakeInn} from '../../game/lake-economy.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
import {loadSuspend,writeSuspend} from '../../game/suspend.mjs';
import {LOCAL_START,walkable} from '../../game/lakeside.mjs';
import {FIELD_SPAWN} from '../../game/northeast-field.mjs';
const grown=heroGrowth(0), fresh={hp:42,mp:15,items:0};
const slot={zone:'lake',...LOCAL_START,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,heart:0,money:31,combatVitals:fresh};
test('a successful stay registers even at full health; an unaffordable stay does not',()=>{
 assert.equal(restAtLakeInn(INN_PRICE-1,fresh,grown).stayed,false);
 const rested=restAtLakeInn(INN_PRICE,fresh,grown);
 assert.equal(rested.stayed,true);assert.equal(rested.money,0);
});
test('defeat loses the floor of 25% of money, restores only one HP and uses the real door',()=>{
 const spent={hp:0,mp:1,items:0};
 assert.deepEqual(settleDefeat(31,spent,grown),{money:24,lost:7,vitals:{hp:1,mp:1,items:0}});
 assert.equal(settleDefeat(3,spent,grown).lost,0);
 const inn=innCheckpoint(LAKE_INN);
 assert.equal(inn.zone,'lake');assert.equal(inn.room,'inn');
 assert.ok(walkable(inn.x,inn.z));
 assert.equal(innCheckpoint('bogus'),null);
 assert.equal(innCheckpoint(null),null);
 assert.ok(Number.isFinite(FIELD_SPAWN.x));
});
test('inn identity and rescue survive suspend, while old saves stay valid',()=>{
 const storage={getItem(){return this.data;},setItem(k,data){this.data=data;}};
 assert.ok(writeSuspend(storage,slot));assert.equal(loadSuspend(storage).lastInn,undefined);
 const record={...slot,...innCheckpoint(LAKE_INN),lastInn:LAKE_INN,rescueLoss:7,rescueBy:"traveller"};
 assert.ok(writeSuspend(storage,record));const restored=loadSuspend(storage);
 assert.equal(restored.lastInn,LAKE_INN);assert.equal(restored.rescueLoss,7);assert.equal(restored.rescueBy,"traveller");
 assert.equal(writeSuspend(storage,{...record,rescueBy:"invalid"}),false);
 assert.equal(writeSuspend(storage,{...slot,lastInn:'unrecognized'}),false);
 assert.equal(writeSuspend(storage,{...slot,lastInn:LAKE_INN,rescueLoss:7}),false);
});
