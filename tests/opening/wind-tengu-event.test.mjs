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
