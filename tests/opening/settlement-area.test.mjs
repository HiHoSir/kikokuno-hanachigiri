import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../../game/wind-field-model.mjs';
import * as O from '../../game/overland.mjs';
import * as E from '../../game/earth-journey.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
import {loadSuspend,loadRecord,SUSPEND_KEY,RECORD_KEY} from '../../game/suspend.mjs';
import {BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE,LAKE_FIELD_SITE,EARTH_FIELD_SITE,fieldSettlementOccupied,fieldSettlementContains} from '../../game/field-settlement.mjs';

const progress={lakeCrossed:true,earthResolved:true,front:true,windStoryFlags:7};
const oldPoints=[
 {zone:'world',x:-3,z:-18.5},
 {zone:'world',x:EARTH_FIELD_SITE.frame.x+EARTH_FIELD_SITE.frame.u*1.5,z:EARTH_FIELD_SITE.frame.z+EARTH_FIELD_SITE.frame.v*1.5},
 {zone:'windfield',x:192.26,z:86.785},
 {zone:'windfield',x:210.0,z:58.5}
];
const walkable=(p)=>p.zone==='world'?W.continuousWalkable(p.x,p.z,.16,true,true):p.zone==='windfield'?W.windWalkable(p.x,p.z):E.earthWalkable('earth',p.x,p.z,.18,true);
test('all four existing field settlement areas exclude old exposed gaps, not just individual buildings or fences',()=>{
 for(const p of oldPoints)assert.equal(walkable(p),false,JSON.stringify(p));
 // Sample the once-permeable narrow rim of both compact wind markers.
 for(const site of [BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE]){
  const {minX,maxX,minZ,maxZ}=site.bounds;
  for(let z=minZ+.26;z<maxZ;z+=.22)for(const x of [minX+.26,maxX-.26]){
   const gate=[site.south,site.north,site.west,site.east].filter(Boolean).some(g=>Math.hypot(g.x-x,g.z-z)<g.halfWidth+.5);
   if(!gate&&fieldSettlementContains(site,{x,z},-.16))assert.equal(fieldSettlementOccupied(site,{x,z},.16),true,site.id+' '+x+','+z);
  }
 }
});
test('all field village contact lines remain walkable through the centre and both shoulders',()=>{
 for(const zone of ['world','windfield'])for(const r of walkingRoutes(zone,progress).filter(r=>r.id==='village-enter'||r.id==='earth-enter'||r.id.startsWith('bridge-village-enter')||r.id.startsWith('east-port-enter'))){
  const n=Math.hypot(...r.through),u=r.through[0]/n,v=r.through[1]/n;
  for(const s of [-.70,0,.70]){
   const lateral=s*r.halfWidth,p={x:r.at.x-u*.45-v*lateral,z:r.at.z-v*.45+u*lateral},from={...p};
   const ok=zone==='world'?W.continuousWalkable(p.x,p.z,.16,true,true):W.windWalkable(p.x,p.z);
   assert.ok(ok,r.id+' approach');
   if(zone==='world')W.walkContinuous(p,u,v,.72,null,true,true);
   else W.walkWind(p,u,v,.72,null);
   assert.equal(walkingTransition(zone,from,p,progress)?.id,r.id,r.id+' '+s);
  }
 }
});
test('pottery north gate is connected beyond the fissure; normal exit and eastern field road remain',()=>{
 assert(walkingRoutes('world',progress).some(r=>r.id==='earth-north-enter'));
 assert(walkingRoutes('earth',progress).some(r=>r.id==='earth-east'));
 assert(walkingRoutes('earth',progress).some(r=>r.id==='earth-return'));
 assert(E.earthWalkable('earth',E.EARTH_EXIT.x,E.EARTH_EXIT.z,.18,true),'the repaired northern road remains passable');
 for(const [x,z] of O.NEXT_ROAD)assert.ok(O.overlandWalkable(x,z,.16,false,true),x+','+z);
 // Check normal eastern road continuously, not just authored vertices.
 for(let i=1;i<O.NEXT_ROAD.length;i++){
  const [x,z]=O.NEXT_ROAD[i-1],[a,b]=O.NEXT_ROAD[i],n=Math.ceil(Math.hypot(a-x,b-z)/.10);
  for(let j=0;j<=n;j++)assert.ok(O.overlandWalkable(x+(a-x)*j/n,z+(b-z)*j/n,.16,false,true),JSON.stringify({i,j}));
 }
});
const base={version:1,settlementLayout:2,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
test('old saves on newly closed settlement edges recover nearby in the field without changing money or progress',()=>{
 for(const p of oldPoints){
  const old={...base,...p};
  const mem=new Map([[SUSPEND_KEY,JSON.stringify(old)],[RECORD_KEY,JSON.stringify(old)]]),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
  for(const r of [loadSuspend(storage),loadRecord(storage)]){
   assert.ok(r,JSON.stringify(old));assert.equal(r.zone,p.zone);assert.ok(walkable(r));assert.notDeepEqual([r.x,r.z],[p.x,p.z]);assert.ok(Math.hypot(r.x-p.x,r.z-p.z)<6);
   assert.equal(r.heart,old.heart);assert.equal(r.money,old.money);assert.deepEqual(r.handled,old.handled);
  }
 }
 const previousSpur={...base,zone:'world',x:46.5,z:-12.4};
 const spurMem=new Map([[SUSPEND_KEY,JSON.stringify(previousSpur)]]),spur=loadSuspend({getItem:k=>spurMem.get(k),setItem:(k,v)=>spurMem.set(k,v)});
 assert.ok(spur);assert.ok(walkable(spur));assert.equal(spur.zone,'world');assert.ok(Math.hypot(spur.x-previousSpur.x,spur.z-previousSpur.z)<5);
 const old={...base,zone:'earth',x:E.EARTH_EXIT.x,z:E.EARTH_EXIT.z},mem=new Map([[SUSPEND_KEY,JSON.stringify(old)]]),r=loadSuspend({getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)});
 assert.ok(r);assert.equal(r.zone,'earth');assert(E.earthWalkable('earth',r.x,r.z,.18,true));assert.ok(Math.hypot(r.x-old.x,r.z-old.z)<6);
});

// These authored trade landmarks match their specific miniature mesh extents.
test('each compact trade landmark is on clear land inside its own field area, away from the gate and houses',()=>{
 const extent={lake:[.57,-.30,.30],earth:[.40,-1.40,.05],wind:[.55,-.08,.08],ship:[.70,-.75,.75]};
 for(const site of [LAKE_FIELD_SITE,EARTH_FIELD_SITE,BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE]){
  const f=site.feature,[rx,z0,z1]=extent[f.style].map(v=>v*f.scale);
  for(const dx of [-rx,rx])for(const dz of [z0,z1]){
   const p={x:f.x+dx,z:f.z+dz};assert.ok(fieldSettlementContains(site,p,-.12),site.id+' extent');
   assert.ok(fieldSettlementOccupied(site,p),site.id+' not a gate throat');
   if(site===LAKE_FIELD_SITE||site===EARTH_FIELD_SITE){const t=O.geography(p.x,p.z);assert.ok(t.s>1.5&&t.l>.6);}
   else assert.ok(W.windTerrain(p.x,p.z).shore>1);
  }
  for(const h of site.houses)assert.ok(f.x+rx<h.x-h.w/2-.22||f.x-rx>h.x+h.w/2+.22||f.z+z1<h.z-h.d/2-.20||f.z+z0>h.z+h.d/2+.20,site.id+' house overlap');
 }
});

test('bridge cannot be reached from the mainland before entering Hashimori through its contact line',()=>{
 const d=.15,s=W.VILLAGE_GATES.southReturn,target=W.VILLAGE_GATES.northReturn,prog={lakeCrossed:true,earthResolved:true};
 const q=[[0,0]],seen=new Set();
 // Traverse the actual walkable coastal terrain; exclude map transitions,
 // so going around the settlement or sliding along its old rim cannot
 // bypass the guarded local gate.
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],p={x:s.x+x*d,z:s.z+z*d},k=x+','+z;
  if(seen.has(k))continue;seen.add(k);
  if(p.x<184||p.x>205||p.z<82||p.z>101||!W.windWalkable(p.x,p.z))continue;
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)>=.3,'reached bridge without entering village');
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
   const t={x:p.x+a*d,z:p.z+b*d};if(!walkingTransition('windfield',p,t,prog))q.push([x+a,z+b]);
  }
 }
 assert.ok(seen.size>1000,'ordinary mainland roads still traverse');
});

test('miniature houses sit on local terrain benches instead of towering foundations',()=>{
 for(const site of [LAKE_FIELD_SITE,EARTH_FIELD_SITE,BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE])for(const q of site.houses){
  const height=(x,z)=>site===LAKE_FIELD_SITE||site===EARTH_FIELD_SITE?O.overlandFloor(x,z,O.overlandGrid(false),true):W.windFloor({x,z});
  const ys=[-1,1].flatMap(a=>[-1,1].map(b=>height(q.x+a*q.w*.51,q.z+b*q.d*.51)));
  assert.ok(Math.max(...ys)-Math.min(...ys)<.60,site.id+' foundation at '+q.x+','+q.z);
 }
});

test('pottery field village is a compact settlement, not a fenced road to the fissure',()=>{
 const s=EARTH_FIELD_SITE,b=s.bounds,f=s.frame,w=b.maxX-b.minX,d=b.maxZ-b.minZ;
 assert(Math.max(w/d,d/w)<1.5,'the settlement must not be a narrow long corridor');
 assert(w*d<52,'the settlement is represented at the same scale as the other field villages');
 const oldRoad={x:f.x-f.v*2.1+f.u*9,z:f.z+f.u*2.1+f.v*9};
 assert(!fieldSettlementContains(s,oldRoad),'the unused former extension is released to real field exploration');
 assert(O.overlandWalkable(oldRoad.x,oldRoad.z,.16,false,true));
 // Local village dimensions and progression remain independent. Both field
 // gates are actual contact lines, and the rear is unlocked only by repair.
 assert(!walkingRoutes('world',{...progress,earthResolved:false}).some(r=>r.id==='earth-north-enter'));
 const route=walkingRoutes('world',progress).find(r=>r.id==='earth-north-enter');
 for(const side of [-.65,0,.65]){
  const [u,v]=route.through,p={x:route.at.x-u*.55-v*side,z:route.at.z-v*.55+u*side},before={...p};
  W.walkContinuous(p,u,v,.82,null,true,true,true);
  assert.equal(walkingTransition('world',before,p,progress)?.id,'earth-north-enter',JSON.stringify(p));
 }
 assert(O.overlandWalkable(E.EARTH_WORLD_NORTH_RETURN.x,E.EARTH_WORLD_NORTH_RETURN.z,.16,false,true));
 assert(O.worldCrackDist(E.EARTH_WORLD_NORTH.x,E.EARTH_WORLD_NORTH.z)>.65,'the gate itself is on the far side of the former fissure');
 for(const h of s.houses)for(const dx of [-h.w/2,h.w/2])for(const dz of [-h.d/2,h.d/2])assert(O.worldCrackDist(h.x+dx,h.z+dz)>.38,'house foundations stay off the former fissure');
 assert(!O.overlandWalkable(56.7,-10.2,.16,false,false),'fissure still blocks eastward travel before the flower vow');
});
