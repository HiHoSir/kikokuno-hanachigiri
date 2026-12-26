import test from 'node:test';import assert from 'node:assert/strict';
import {windTenguEvent,windBridgePoint,WIND_TENGU,WIND_TENGU_TRIGGER} from '../../game/wind-tengu-event.mjs';
import {WIND_BRIDGE,toContinuousWorld,bridgeCoordinates,windWalkable} from '../../game/wind-field-model.mjs';
import {ENEMIES,SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
test('midbridge boss requires priestess permit and cannot recur',()=>{
 const a=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER-.1)),b=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER+.1));
 assert.equal(windTenguEvent('world',a,b,3),null);const e=windTenguEvent('world',a,b,7);assert.equal(e.id,WIND_TENGU);assert.equal(e.enemy,'tengu');assert.ok(Math.hypot(e.x-b.x,e.z-b.z)>5);assert.equal(windTenguEvent('world',a,b,15),null);assert.equal(windTenguEvent('lake',a,b,7),null);
 const p=windBridgePoint(WIND_TENGU_TRIGGER,4);assert.equal(windTenguEvent('windfield',p,p,7),null);
 assert.ok(windWalkable(windBridgePoint(WIND_TENGU_TRIGGER).x,windBridgePoint(WIND_TENGU_TRIGGER).z));
});
test('tengu is a fixed boss with reward and save id',()=>{assert.equal(ENEMIES.tengu.boss,true);assert.ok(ENEMIES.tengu.hp>105);assert.ok(battleReward(0,'tengu','win').gain>62);assert.ok(travelProceeds(0,'tengu','win').money>58);assert.ok(SAVED_ENCOUNTER_IDS.includes(WIND_TENGU));});

import {WIND_TENGU_AFTER,WIND_TENGU_DEPART_SECONDS,windTenguAftermathPose,windTenguSurvivesVictory,windTenguAftermathEvent,WIND_TENGU_CHILDREN,WIND_TENGU_RECONCILE,windChildrenAt,windKitePose} from '../../game/wind-tengu-event.mjs';
test('the bridge victory keeps the same living Tengu for reconciliation, not a second battle or death fade',()=>{
 assert.equal(windTenguSurvivesVictory(WIND_TENGU,'win',false),true);
 assert.equal(windTenguSurvivesVictory(WIND_TENGU,'lose',false),false);
 assert.equal(windTenguSurvivesVictory(WIND_TENGU,'win',true),false,'battle debug can restart without story actor');
 assert.equal(windTenguSurvivesVictory('frog','win',false),false);
 const at=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER));
 const peace=windTenguAftermathPose(at,'dialogue',5,false);
 assert.deepEqual(peace,{...at,mode:'peace',lift:0,reveal:1,done:false});
 const start=windTenguAftermathPose(at,'depart',0,false);
 assert.equal(start.lift,0);assert.deepEqual([start.x,start.z],[at.x,at.z]);
 const middle=windTenguAftermathPose(at,'depart',WIND_TENGU_DEPART_SECONDS*.5,false);
 assert.ok(middle.lift>0&&middle.reveal===1&&!middle.done);
 const end=windTenguAftermathPose(at,'depart',WIND_TENGU_DEPART_SECONDS,false);
 assert.ok(end.lift>4&&end.done&&end.reveal===1,'flies away alive instead of opacity fade');
 const reduced=windTenguAftermathPose(at,'depart',WIND_TENGU_DEPART_SECONDS,true);assert.ok(reduced.done&&reduced.lift<=end.lift);
 const text=WIND_TENGU_AFTER.map(x=>x[1]).join('');
 assert.match(text,/帆船/);assert.match(WIND_TENGU_CHILDREN.map(x=>x[1]).join(""),/風を/);assert.match(WIND_TENGU_RECONCILE.map(x=>x[1]).join(""),/見守/);assert.equal(WIND_TENGU_RECONCILE.at(-1)[2],"flower-bond");
});

import {bondInstruments} from '../../game/bond-instruments.mjs';
test('completed wind bond grants a unique flute and legacy victory can finish without refighting',()=>{
 const a=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER-.1)),b=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER+.1));
 assert.equal(windTenguAftermathEvent('world',a,b,7),null);
 assert.equal(windTenguAftermathEvent('world',a,b,31),null);
 const e=windTenguAftermathEvent('world',a,b,15);assert.ok(e);assert.ok(Math.hypot(e.x-b.x,e.z-b.z)>3.5);
 const inside=toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER+.4));const again=windTenguAftermathEvent('world',inside,inside,15);assert.ok(Math.hypot(again.x-inside.x,again.z-inside.z)>3.5);
 assert.equal(windTenguEvent('world',a,b,15),null);
 assert.equal(bondInstruments({windFlags:15}).length,0);
 assert.deepEqual(bondInstruments({windFlags:31}).map(x=>x.name),['風の篠笛']);
 assert.equal(windChildrenAt('world').length,2);
 assert.ok(windKitePose(b,0).y>0);
});
