import test from 'node:test';
import assert from 'node:assert/strict';
import {WIND_ENEMY_DEFS,WIND_HABITAT_POOLS,windFormation,WIND_BELL_SITE} from '../../game/wind-enemies.mjs';
test('six fixed enemies with meaningful specialties and bounded recovery',()=>{
 const e=WIND_ENEMY_DEFS;
 assert.deepEqual(Object.keys(e).sort(),['weasel','kite','gecko','hermit','windWoman','bell'].sort());
 for(const v of Object.values(e)){
  for(const k of ['hp','mp','atk','def','speed','spellPower','heart','money','radius'])assert(Number.isFinite(v[k])&&v[k]>=0,k);
  assert(v.hp>=48&&v.hp<=76);assert(v.heart>=16);
 }
 assert(e.weasel.speed>e.gecko.speed);assert(e.kite.speed>e.hermit.speed);
 assert(e.gecko.def>=16&&e.hermit.def>=16);assert(e.windWoman.spellPower>=20);
 assert(e.bell.heart>e.weasel.heart);
 assert(e.windWoman.actions.some(([a])=>a.kind==='heal'));assert(e.bell.actions.some(([a])=>a.kind==='guard'&&a.barrier));
});
test('ordinary habitat pools keep rare wind-bell outside general random encounters',()=>{
 assert(WIND_HABITAT_POOLS.grass.some(([e])=>e==='weasel'));
 assert(!WIND_HABITAT_POOLS.water.some(([e])=>e==='hermit'));
 assert(WIND_HABITAT_POOLS.coast.some(([e])=>e==='hermit'));
 assert(WIND_HABITAT_POOLS.cliff.some(([e])=>e==='gecko'));
 assert(WIND_HABITAT_POOLS.wood.some(([e])=>e==='windWoman'));
 for(const entries of Object.values(WIND_HABITAT_POOLS)){
  assert.equal(entries.reduce((n,[,w])=>n+w,0),100);
  assert(!entries.some(([e])=>e==='bell'));
 }
});
test('solo and rare always single; joined party gets at most two mixed enemies',()=>{
 for(const h of ['grass','wood','water','cliff']){
  for(const [lead] of WIND_HABITAT_POOLS[h]){
   assert.deepEqual(windFormation(lead,h,false,()=>0),[lead]);
   assert.deepEqual(windFormation(lead,h,true,()=>.99),[lead]);
   const p=windFormation(lead,h,true,()=>0);
   assert.equal(p.length,2);assert.equal(p[0],lead);
   assert(!p.includes('bell'));
  }
 }
 assert.deepEqual(windFormation('bell','grass',true,()=>0),['bell']);
 assert.deepEqual(windFormation('tengu','grass',true,()=>0),['tengu']);
});
test('the rare bell requires authored footing and northwest sea heading',()=>{
 assert.deepEqual(WIND_BELL_SITE.at,{x:213.8,z:50.65});
 assert(Math.abs(Math.hypot(...WIND_BELL_SITE.forward)-1)<1e-9);
 assert(WIND_BELL_SITE.forward.every(v=>v<0));
 assert.equal(WIND_BELL_SITE.zone,'windfield');
 assert(WIND_BELL_SITE.radius<=.7);
});
