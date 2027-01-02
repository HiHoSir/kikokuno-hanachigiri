import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {overlandWalkable,OVERLAND_START,VILLAGE_GATE,walkOverland} from '../../game/overland.mjs';
import * as encounter from '../../game/overland-encounters.mjs';
import {ENEMIES,findEncounter} from '../../game/opening-encounters.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {existsSync} from 'node:fs';

test('the overland pace accumulates real walking metres, not stationary frames',()=>{
 const pace=encounter.createOverlandPace(()=>0);
 for(let i=0;i<100;i++)assert.equal(pace.step(0),false);
 assert.equal(pace.step(11.5),false);
 assert.equal(pace.step(.5),true);
});

test('overland sites select by destination habitat and skip gates, water, and obstructions',()=>{
 const stage={...buildOverland(new T.Scene(),false,true,false,false),random:()=>0};
 const grass={x:6,z:5}, grassEvent=encounter.overlandEncounterSite(grass,[0,-1],stage);
 assert.equal(grassEvent?.enemy,'frog');
 assert.equal(grassEvent.zone,'world');
 assert.equal(grassEvent.repeatable,true);
 const hero={x:-3,z:-10},lake=encounter.overlandEncounterSite(hero,[.8,-.6],stage);
 assert.equal(lake?.enemy,'crab');
 for(const [p,e] of [[grass,grassEvent],[hero,lake]]){
  const dx=e.x-p.x,dz=e.z-p.z,gap=Math.hypot(dx,dz);
  assert.ok(gap>=3.199&&gap<=3.75&&overlandWalkable(e.x,e.z));
  assert.ok(walkOverland({...p},dx/gap,dz/gap,gap,stage.obstacles)>=gap-.02);
 }
 for(const p of [OVERLAND_START,VILLAGE_GATE,{x:7.2,z:-17.2},{x:-10.62,z:2.68}])
  assert.equal(encounter.overlandEncounterSite(p,[1,0],stage),null);
 assert.equal(encounter.overlandEncounterSite(grass,[0,0],stage),null);
 assert.equal(encounter.overlandEncounterSite(grass,[0,-1],{...stage,obstacles:{blocks:()=>true}}),null);
 assert.equal(findEncounter('lake',hero,1,1,0,[]),null);
});

test('the grassland prototype enemy has a published sprite and grants currency and heart only on victory',()=>{
 assert.equal(ENEMIES.susuki.name,'すすきかぶり');
 assert.ok(existsSync(new URL('../../game/'+enemySpriteSpec('susuki').asset,import.meta.url)));
 assert.equal(battleReward(0,'susuki','win').gain,9);
 assert.equal(travelProceeds(0,'susuki','win').gain,9);
 assert.equal(battleReward(0,'susuki','lose').gain,0);
 assert.equal(travelProceeds(0,'susuki','flee').gain,0);
});

test('lake approach gives gentler dry-road encounters without weakening the neighboring wilds',()=>{
 const stage=buildOverland(new T.Scene(),false,true,false,false);
 const direct={x:4.24,z:1.79},offRoad={x:6,z:5};
 const roll=(p,heading,r)=>encounter.overlandEncounterSite(p,heading,{...stage,random:()=>r});
 const roadIds=new Set();
 for(const r of [.01,.25,.49,.51,.75,.99]){
  const e=roll(direct,[-.5,-.86],r);
  assert.ok(e,'a walkable spawn must be available');
  assert.ok(['frog','mouse'].includes(e.enemy),JSON.stringify(e));
  roadIds.add(e.enemy);
 }
 assert.deepEqual(roadIds,new Set(['frog','mouse']));
 assert.equal(roll(offRoad,[1,0],.01)?.enemy,'susuki');
 assert.equal(roll(offRoad,[1,0],.70)?.enemy,'tanuki');
 // Water habitat, rarity, and region independent enemy definition remain intact.
 assert.equal(roll({x:-3,z:-10},[.8,-.6],.01)?.enemy,'crab');
 assert.equal(ENEMIES.susuki.hp,29);
 assert.equal(ENEMIES.susuki.atk,23);
});
