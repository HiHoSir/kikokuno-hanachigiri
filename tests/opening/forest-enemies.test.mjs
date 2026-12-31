import test from 'node:test';
import assert from 'node:assert/strict';
import {FOREST_ENEMY_DEFS,FOREST_HABITAT_POOLS,FOREST_MODEL_VARIANTS,FOREST_FAUNA_DISPLAY} from '../../game/forest-enemies.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {chooseHabitatEnemy,encounterRadius} from '../../game/encounter-habitats.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {hasEnemyModel} from '../../game/enemy-models.mjs';
test('Shizukumori uses independent species with fixed stats, named color variants, rewards and habitat distributions',()=>{
 for(const [id,def] of Object.entries(FOREST_ENEMY_DEFS)){
  const variant=FOREST_MODEL_VARIANTS[id];
  assert.ok(hasEnemyModel(id));
  if(variant){assert.notEqual(ENEMIES[id].name,ENEMIES[variant.source].name);assert.ok(ENEMIES[id].hp>ENEMIES[variant.source].hp);assert.notDeepEqual(variant.tint,[1,1,1]);}else assert.ok(FOREST_FAUNA_DISPLAY[id]);
  assert.equal(battleReward(0,id,'win').gain,def.heart);
  assert.equal(travelProceeds(0,id,'win').gain,def.money);
  assert.ok(encounterRadius(id)>0);
 }
 for(const [habitat,pool] of Object.entries(FOREST_HABITAT_POOLS)){
  const selected=new Set(Array.from({length:100},(_,i)=>chooseHabitatEnemy('forest',habitat,()=>i/100)));
  assert.deepEqual(selected,new Set(pool.map(([id])=>id)));
 }
 assert.ok(FOREST_HABITAT_POOLS.wood.some(([id])=>id==='oldKodama'));
 assert.ok(FOREST_HABITAT_POOLS.wood.some(([id])=>id==='forestOwl'));
 assert.ok(FOREST_HABITAT_POOLS.grass.some(([id])=>id==='armoredBeetle'));
 assert.ok(FOREST_HABITAT_POOLS.water.some(([id])=>id==='forestSnake'));
 assert.ok(FOREST_HABITAT_POOLS.water.some(([id])=>id==='sawaHime'));
 assert.ok(FOREST_HABITAT_POOLS.cliff.some(([id])=>id==='mossWall'));
 assert.ok(FOREST_HABITAT_POOLS.grass.some(([id])=>id==='bambooMouse'));
});
test('forest island encounters run on its actual walkable atlas, rather than the old wind-area bounds',async()=>{
 const {FOREST_ROUTES}=await import('../../game/forest-region.mjs');
 const {forestWalkable,windFloor}=await import('../../game/wind-field-model.mjs');
 const {windEncounterSite,windEncounterSafe}=await import('../../game/wind-field.mjs');
 let event=null,there=null;
 for(const route of FOREST_ROUTES)for(let j=1;j<route.length&&!event;j++){
  const a=route[j-1],b=route[j],dx=b.x-a.x,dz=b.z-a.z;
  for(let i=0;i<10&&!event;i++){
   const hero={x:a.x+dx*i/10,z:a.z+dz*i/10};
   if(!forestWalkable(hero)||windEncounterSafe(hero))continue;
   const options={height:(x,z)=>windFloor({x,z}),random:()=>.13,joined:true};
   event=windEncounterSite(hero,[dx,dz],options);there=hero;
  }
 }
 assert.ok(event,'forest-wide land encounter reachable');assert.ok(there);
 assert.ok(FOREST_ENEMY_DEFS[event.enemy]||['weasel','kodama','hermit','kawahime','gecko'].includes(event.enemy));
 assert.ok(Number.isFinite(event.waterY)||forestWalkable(event,encounterRadius(event.enemy)));
});
