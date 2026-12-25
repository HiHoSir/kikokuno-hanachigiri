import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GATES,ATLAS_VISTA,migrateWorldPosition} from '../../game/world-atlas-connections.mjs';
import {OVERLAND_START,VILLAGE_RETURN,overlandWalkable,isFarRegion} from '../../game/overland.mjs';
import {loadSuspend,loadRecord,writeSuspend,writeRecord} from '../../game/suspend.mjs';
const key='hanachigiri:story:suspend',recordKey='hanachigiri:story:record';
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};};
const base={version:1,zone:'world',face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,heart:150,money:100};
test('approved existing regional scene, route, encounters and camera are still production',()=>{
 const s=fs.readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(s,/area==='world'\?buildConnectedWind\([^;]+buildOverland\(/);
 assert.match(s,/walkContinuous\(/);assert.match(s,/isOverlandEncounterSafe\(/);
 assert.match(s,/zone==='world'\)pose=\(skirmish\?overlandBattleBasePose:lookOverland\)/);
 assert.doesNotMatch(s,/buildAtlasField\(/);
});
test('existing field saves retain coordinates and story state',()=>{
 const mem=storage();const old={...base,...OVERLAND_START};
 mem.setItem(key,JSON.stringify(old));assert.deepEqual(loadSuspend(mem),Object.fromEntries(Object.entries(old).filter(([k])=>k!=='version')));
});
test('both new-world save kinds restore the corresponding preserved field side with flags and inventory intact',()=>{
 for(const [id,crossed,resolved] of [['overland-return',false,false],['village-enter',false,false],['far-bank',true,false],['earth-enter',true,false],['clay-enter',true,false],['earth-north-enter',true,true],['earth-next',true,true]]){
  const mem=storage(),p=GATES[id].back,b={...base,...p,worldAtlas:1,...(crossed?{mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,handled:['mizuchi-boss']}:{}),...(resolved?{earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian']}:{}),combatVitals:{hp:10,mp:5,items:2}};
  mem.setItem(key,JSON.stringify(b));mem.setItem(recordKey,JSON.stringify(b));
  for(const r of [loadSuspend(mem),loadRecord(mem)]){
   assert.ok(r,id);assert.ok(overlandWalkable(r.x,r.z,.16,false,resolved),id+' walkable');
   assert.equal(isFarRegion(r.x,r.z),crossed,id+' side');assert.equal(r.heart,150);assert.equal(r.money,100);assert.deepEqual(r.combatVitals,b.combatVitals);
   assert.equal(Boolean(r.earthResolved),resolved);assert.equal(r.worldAtlas,undefined);
  }
  const r=loadSuspend(mem);assert.equal(writeSuspend(mem,r),true);
  assert.deepEqual(JSON.parse(mem.getItem(key+':atlas-before-restore')),b);
  assert.equal(writeRecord(mem,loadRecord(mem)),true);
  assert.deepEqual(JSON.parse(mem.getItem(recordKey+':atlas-before-restore')),b);
 }
});
test('a saved original location is reused when it matches the migrated atlas position',()=>{
 const mem=storage(),old={...base,x:-8.62,z:3.12};
 const p=migrateWorldPosition(old,false,false);
 mem.setItem(key+':pre-atlas',JSON.stringify(old));
 mem.setItem(key,JSON.stringify({...old,...p,worldAtlas:1,money:130}));
 const r=loadSuspend(mem);assert.equal(r.x,old.x);assert.equal(r.z,old.z);assert.equal(r.money,130);
});

