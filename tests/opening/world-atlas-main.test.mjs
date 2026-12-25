import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../game/world-expedition-model.mjs';
import {GATES,ATLAS_START,atlasWalkable,atlasRoutes,migrateWorldPosition} from '../../game/world-atlas-connections.mjs';
import {crossedRoute} from '../../game/contact-line.mjs';

test('canonical field gates and return positions use the approved geography',()=>{
 for(const [id,g] of Object.entries(GATES)){
  for(const l of [-g.halfWidth*.8,0,g.halfWidth*.8]){
   const a={x:g.at.x-g.through[0]*.25-g.through[1]*l,z:g.at.z-g.through[1]*.25+g.through[0]*l};
   const b={x:a.x+g.through[0]*.5,z:a.z+g.through[1]*.5};
   assert.ok(atlasWalkable(a.x,a.z,.16,g.min>=2),id+' front');
   assert.ok(atlasWalkable(b.x,b.z,.16,g.min>=2),id+' behind');
   const routes=atlasRoutes('world',{lakeCrossed:true,earthResolved:true,front:true});
   assert.equal(crossedRoute(routes,a,b)?.id,id);
   assert.equal(crossedRoute(routes,b,a)?.id,undefined);
  }
  assert.ok(atlasWalkable(g.back.x,g.back.z,.16,g.min>=2),id+' return');
 }
 assert.ok(atlasWalkable(ATLAS_START.x,ATLAS_START.z));
});
test('locked chapter lines do not trigger before the existing story flags',()=>{
 const before=atlasRoutes('world',{}).map(r=>r.id);
 assert.deepEqual(before,['overland-return','village-enter']);
 const crossed=atlasRoutes('world',{lakeCrossed:true}).map(r=>r.id);
 assert.ok(crossed.includes('far-bank')&&crossed.includes('earth-enter')&&crossed.includes('clay-enter'));
 assert.ok(!crossed.includes('earth-next')&&!crossed.includes('earth-north-enter'));
 assert.ok(atlasRoutes('world',{lakeCrossed:true,earthResolved:true}).some(r=>r.id==='earth-next'));
});
test('old world saves map to an accessible correct side of the lake',()=>{
 for(const [old,crossed,resolved] of [[{x:7.25,z:15.25},false,false],[{x:-2.2,z:-16.15},false,false],[{x:16.35,z:-10.45},true,false],[{x:38,z:-13.45},true,false],[{x:59.95,z:-10},true,true]]){
  const p=migrateWorldPosition(old,crossed,resolved);
  assert.ok(atlasWalkable(p.x,p.z,.16,resolved));
  assert.ok(crossed?p.x>M.artPoint(310,532).x:p.x<M.artPoint(310,532).x);
 }
});
import fs from 'node:fs';
const app=()=>fs.readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
test('normal story builds the atlas field, not the independent debug expedition',()=>{
 assert.match(app(),/area==='world'\?buildAtlasField\(/);
 assert.match(app(),/atlasTransition\(zone,\{x:prevX,z:prevZ\},hero/);
 assert.match(app(),/zone==='world'\?walkAtlas\(/);
 assert.match(app(),/zone==='world'\)pose=\(skirmish\?overlandBattleBasePose:lookOverland\)/);
});
test('main saves distinguish atlas coordinates and do not reinterpret them as legacy',()=>{
 assert.match(app(),/slot\?\.worldAtlas!==1/);
 assert.match(app(),/zone==='world'\?\{worldAtlas:1\}/);
 const save=fs.readFileSync(new URL('../../game/suspend.mjs',import.meta.url),'utf8');
 assert.match(save,/worldAtlas===1\?\(x,z\)=>atlasWalkable/);
 assert.match(save,/worldAtlas===1\?\{worldAtlas:1\}/);
});
test('the fissure has the same real chunk geometry before and after restoration',()=>{
 const scene=fs.readFileSync(new URL('../../game/world-expedition-scene.mjs',import.meta.url),'utf8');
 assert.match(scene,/function setRepairProgress\(value\)/);
 assert.match(scene,/terrain\(x,z,2\)/);
 assert.match(scene,/repairRows/);
});
import {loadSuspend,writeSuspend,loadRecord,writeRecord} from '../../game/suspend.mjs';
test('ordinary suspend and journey record round-trip new coordinates including chapter progress',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const state={zone:'world',...GATES['earth-next'].back,worldAtlas:1,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
 assert.equal(writeSuspend(storage,state),true);assert.deepEqual(loadSuspend(storage),state);
 assert.equal(writeRecord(storage,state),true);assert.deepEqual(loadRecord(storage),state);
 const bad={...state,x:M.DOCKS.lakeWest.x+18,z:M.DOCKS.lakeWest.z};
 assert.equal(writeSuspend(storage,bad),false);assert.deepEqual(loadSuspend(storage),state);
});
test('each local exit returns to its corresponding world entry rather than legacy coordinates',()=>{
 const progress={lakeCrossed:true,earthResolved:true,front:true};
 const pairs=[['field','ridge-enter','overland-return'],['lake','village-exit','village-enter'],['lake','far-field','far-bank'],['earth','earth-return','earth-enter'],['earth','earth-east','earth-north-enter'],['clay','clay-return','clay-enter'],['earthland','earthland-return','earth-next']];
 for(const [zone,id,gate] of pairs){
  const route=atlasRoutes(zone,progress).find(r=>r.id===id);
  assert.ok(route,id);
  assert.deepEqual(route.position,GATES[gate].back);
  assert.deepEqual(route.forward,GATES[gate].through.map(n=>-n));
 }
});
test('first atlas save preserves the legacy record for rollback',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const legacy={version:1,zone:'world',x:7.25,z:15.25,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,heart:0,money:0};
 const key='hanachigiri:story:suspend';data.set(key,JSON.stringify(legacy));
 const newSave={...legacy,...ATLAS_START,worldAtlas:1};
 assert.equal(writeSuspend(storage,newSave),true);
 assert.deepEqual(JSON.parse(data.get(key+':pre-atlas')),legacy);
 assert.equal(loadSuspend(storage).worldAtlas,1);
});
import * as T from '../../game/assets/three.mjs';
import {makeExpeditionScene} from '../../game/world-expedition-scene.mjs';
import {ATLAS_REPAIR_FOCUS} from '../../game/world-atlas-connections.mjs';
test('actual rendered fissure vertices rise during the repair cut',()=>{
 const scene=new T.Scene(),field=makeExpeditionScene(scene,{soft:true,stage:0});
 field.update(ATLAS_REPAIR_FOCUS);
 const rows=[];scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.soilPaint)rows.push([o.geometry.attributes.position,o.geometry.attributes.position.array.slice()]);});
 assert.ok(rows.length);
 field.setRepairProgress(.5);
 assert.ok(rows.some(([p,a])=>p.array.some((v,i)=>i%3===1&&v>a[i]+.2)));
 field.setRepairProgress(0);
 assert.ok(rows.every(([p,a])=>p.array.every((v,i)=>Math.abs(v-a[i])<1e-5)));
});
import {buildAtlasField,atlasDebugBattleArena} from '../../game/world-atlas-field.mjs';
test('existing broad-field debug enemies still have real safe battle locations',()=>{
 const stage=buildAtlasField(new T.Scene(),true,null);
 for(const id of ['susuki','tanuki','nurikabe']){
  const r=atlasDebugBattleArena(id,stage);assert.ok(r,id);assert.equal(r.event.enemy,id);
  assert.ok(atlasWalkable(r.at.x,r.at.z));assert.ok(atlasWalkable(r.event.x,r.event.z));
 }
});
