import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../game/wind-field-model.mjs';
import {loadSuspend,SUSPEND_KEY,writeSuspend} from '../../game/suspend.mjs';
import {walkingTransition} from '../../game/map-transitions.mjs';

const {a,b,extend}=W.WIND_BRIDGE,L=Math.hypot(b.x-a.x,b.z-a.z);
const ux=(b.x-a.x)/L,uz=(b.z-a.z)/L;
const at=(along,side=0)=>({x:a.x+along*ux-side*uz,z:a.z+along*uz+side*ux});
const progress={lakeCrossed:true,earthResolved:true,windStoryFlags:7};
const oldSave={zone:'windfield',face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};

// The rail is built at +/-1.36; its thickest post cap occupies 1.26 to 1.48.
// Even where the shore is underneath the deck, it is not a valid side exit.
test('existing land beneath either bridge railing cannot override collision',()=>{
 for(const along of [L-3,L-1,L,L+.65]){
  assert.ok(W.windWalkable(at(along).x,at(along).z));
  for(const side of [-1,1])for(const across of [1.15,1.30,1.36,1.5]){
   const p=at(along,side*across),q=W.toContinuousWorld(p);
   assert.equal(W.windWalkable(p.x,p.z),false,JSON.stringify({along,side,across}));
   for(const forest of [false,true])assert.equal(W.continuousWalkable(q.x,q.z,.16,true,true,forest),false);
  }
 }
});
test('direct and diagonal movement cannot pass through either rail in either coordinate system',()=>{
 for(const side of [-1,1])for(const along of [L-3,L-1])for(const slope of [0,.3,-.3])for(const continuous of [false,true]){
  const start=at(along),p=continuous?W.toContinuousWorld(start):start;
  const u=-uz*side+slope*ux,v=ux*side+slope*uz;
  if(continuous)W.walkContinuous(p,u,v,5,null,true,true,true);else W.walkWind(p,u,v,5);
  const q=W.bridgeCoordinates(continuous?W.toWindAtlas(p):p);
  assert.ok(Math.abs(q.side)<=1.10+1e-8,JSON.stringify({side,along,slope,continuous,...q}));
 }
});
test('open bridge end, normal deck road, and directed village contact remain reachable',()=>{
 for(const side of [-.9,0,.9]){
  const p=at(L-2,side),d=W.walkWind(p,ux,uz,2+extend+.25);
  assert.ok(d>2+extend+.2,JSON.stringify({side,d,p}));
 }
 const {northField,northReturn}=W.VILLAGE_GATES;
 const p=W.toContinuousWorld(northReturn),from={...p};
 W.walkContinuous(p,0,1,2,null,true,true,true);
 const entered=walkingTransition('world',from,p,progress);
 assert.equal(entered?.id,'bridge-village-enter-north');
});
test('a legacy suspend on a drawn bridge rail resumes on the same bridge, not another island',()=>{
 for(const side of [-1,1])for(const zone of ['windfield','world']){
  const q=at(L-1,side*1.28),p=zone==='world'?W.toContinuousWorld(q):q;
  const record={...oldSave,...p,zone,version:1,settlementLayout:2};
  const map=new Map([[SUSPEND_KEY,JSON.stringify(record)]]),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  const loaded=loadSuspend(storage);
  assert.ok(loaded,JSON.stringify(record));
  assert.equal(loaded.zone,zone);
  assert.equal(loaded.heart,oldSave.heart);
  const safe=W.bridgeCoordinates(zone==='world'?W.toWindAtlas(loaded):loaded);
  assert.ok(Math.abs(safe.side)<=1.10&&Math.abs(safe.along-(L-1))<.01,JSON.stringify(safe));
  assert.ok(!writeSuspend(storage,record));
 }
});

import {FOREST_BRIDGE,forestBridgeCoordinates} from '../../game/forest-region.mjs';
const fb=FOREST_BRIDGE,forestAt=(along,side=0)=>({x:fb.at.x+along*fb.ux-side*fb.uz,z:fb.at.z+along*fb.uz+side*fb.ux});
test('the same side-rail rule protects Shizukumori footbridge and retains its open ends',()=>{
 for(const along of [-2,-.8,0,.8,2])for(const side of [-1,1]){
  const q=forestAt(along,side*1.08),p=W.toContinuousWorld(q);
  assert.equal(W.forestWalkable(q),false,JSON.stringify(q));
  assert.equal(W.continuousWalkable(p.x,p.z,.16,true,true,true),false);
 }
 for(const along of [-2,2])for(const side of [-1,1])for(const slope of [0,.2,-.2]){
  const p=W.toContinuousWorld(forestAt(along));
  W.walkContinuous(p,-fb.uz*side+slope*fb.ux,fb.ux*side+slope*fb.uz,1.9,null,true,true,true);
  const q=forestBridgeCoordinates(W.toWindAtlas(p));
  assert.ok(Math.abs(q.side)<=fb.halfWidth-.09-.065-.16+1e-8,JSON.stringify(q));
 }
 const p=W.toContinuousWorld(forestAt(-fb.halfLength-.2));
 assert.ok(W.walkContinuous(p,fb.ux,fb.uz,fb.halfLength*2+.4,null,true,true,true)>fb.halfLength*2+.35);
});

test('Shizukumori legacy suspension in the railing preserves party and story progress',()=>{
 const q=forestAt(-2,1.08),p=W.toContinuousWorld(q);
 const record={...oldSave,...p,zone:'world',version:1,settlementLayout:2,windFlags:31,shirotaeProgress:createShirotaeProgress(),handled:['mizuchi-boss','earth-guardian','wind-tengu'],innerVesselDock:'forest'};
 const map=new Map([[SUSPEND_KEY,JSON.stringify(record)]]),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const loaded=loadSuspend(storage);
 assert.ok(loaded);
 const safe=forestBridgeCoordinates(W.toWindAtlas(loaded));
 assert.ok(Math.abs(safe.along+2)<.001&&Math.abs(safe.side)<.865);
 assert.equal(loaded.windFlags,31);
 assert.equal(loaded.innerVesselDock,'forest');
});
import {createShirotaeProgress} from '../../game/shirotae-growth.mjs';
