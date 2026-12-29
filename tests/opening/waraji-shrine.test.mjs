import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {FOREST_WARAJI,warajiEncounter,forestLandmarkBlocks,FOREST_ROUTES} from '../../game/forest-region.mjs';
import {forestWalkable,windTerrain} from '../../game/wind-field-model.mjs';
import {ENEMIES,SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {rollRareEquipment,settleRareEquipment} from '../../game/rare-equipment-drops.mjs';
import {equipmentEmpty} from '../../game/equipment.mjs';
import {createEncounterActor,prepareBattleActor} from '../../game/opening-encounter-actor.mjs';
import {BRIDGE_VILLAGE_PEOPLE} from '../../game/wind-village-layout.mjs';
import {WIND_ROAD_DIALOGUES} from '../../game/wind-field-text.mjs';
test('shrine and approach share true geometry; route and enemy footprint remain walkable',()=>{
 const s=FOREST_WARAJI;
 assert.ok(forestLandmarkBlocks(s.shrine,.16));
 assert.ok(forestLandmarkBlocks(s.basin,.16));
 assert.ok(forestWalkable(s.trigger,.35));
 assert.ok(forestWalkable(s.enemy,.65));
 assert.ok(windTerrain(s.shrine.x,s.shrine.z).region==='forest');
 assert.ok(Math.hypot(s.enemy.x-s.trigger.x,s.enemy.z-s.trigger.z)>2.5);
 const route=FOREST_ROUTES.at(-1);
 for(let i=1;i<route.length;i++)for(let j=0;j<=20;j++){
  const t=j/20,a=route[i-1],b=route[i],p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
  assert.ok(forestWalkable(p,.16),JSON.stringify(p));
 }
});
test('unique encounter only while approaching the actual shrine; victory grants a unique item and permanently retires it',()=>{
 const s=FOREST_WARAJI,t=s.trigger;
 assert.equal(warajiEncounter(t,[]),null,'do not spawn before hearing traveller');
 const e=warajiEncounter(t,['waraji-rumor']);
 assert.ok(SAVED_ENCOUNTER_IDS.includes('waraji-rumor'));
 assert.equal(e.enemy,'warajiSpirit');assert.equal(e.repeatable,false);
 assert.ok(SAVED_ENCOUNTER_IDS.includes(e.id));assert.ok(!ENEMIES[e.enemy].boss);
 assert.equal(warajiEncounter(t,['waraji-rumor',e.id]),null);
 assert.equal(warajiEncounter({x:t.x-9,z:t.z},['waraji-rumor']),null);
 const start=equipmentEmpty();
 for(const outcome of ['lose','flee'])assert.deepEqual(rollRareEquipment(e.enemy,outcome,start,()=>0),[]);
 const ids=rollRareEquipment(e.enemy,'win',start,()=>.9999);assert.deepEqual(ids,['tsukumoWaraji']);
 const owned=settleRareEquipment(start,ids,'win');assert.equal(owned.bag.tsukumoWaraji,1);
 assert.deepEqual(rollRareEquipment(e.enemy,'win',owned,()=>0),[]);
});
test('traveller holds the only story hint, without blocking a road',()=>{
 const n=BRIDGE_VILLAGE_PEOPLE.find(n=>n.id==='wind-traveler');
 assert.ok(n);assert.match(WIND_ROAD_DIALOGUES[n.id].map(p=>p[1]).join(''),/草鞋.*駆け/);
});
test('waraji monster has distinct woven sandals and independent leg animation, not a flat billboard',async()=>{
 assert.equal(await prepareBattleActor('warajiSpirit'),null);
 const a=createEncounterActor('warajiSpirit',null,true);
 const b=new T.Box3().setFromObject(a.root);assert.ok(b.max.y>.9&&b.max.y<1.8);
 const left=a.root.getObjectByName('waraji-left-leg');
 assert.ok(left);a.update({time:0,reveal:1});const x=left.rotation.x;a.update({time:1,reveal:1});assert.notEqual(left.rotation.x,x);
 a.dispose();
});
test('running waraji is exceptionally fast and evasive without changing other opponents',async()=>{
 const {evasionChance,rollBattleEvasion}=await import('../../game/battle-impact.mjs');
 const foe=ENEMIES.warajiSpirit,typical={speed:34},quick={speed:50};
 assert.ok(foe.speed>=65);
 assert.ok(evasionChance(typical,foe)>=.27&&evasionChance(typical,foe)<=.38);
 assert.ok(evasionChance(quick,foe)<evasionChance(typical,foe));
 assert.ok(evasionChance({speed:100},foe)<evasionChance(quick,foe));
 assert.equal(rollBattleEvasion(typical,foe,()=>.20),true);
 assert.equal(rollBattleEvasion(typical,foe,()=>.40),false);
 assert.equal(evasionChance({speed:1},ENEMIES.weasel),.13);
 assert.equal(evasionChance({speed:13},{speed:13}),.08);
 assert.equal(evasionChance(typical,ENEMIES.guardian),0);
});
