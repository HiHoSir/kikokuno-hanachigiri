import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {buildBridgeVillage,buildEastPort} from '../../game/wind-field-scene.mjs';
import {walkable as lakeWalkable,stepLake} from '../../game/lakeside.mjs';
import {earthWalkable,walkEarth} from '../../game/earth-journey.mjs';
import {bridgeVillageWalkable,eastPortWalkable,walkBridgeVillage,walkEastPort} from '../../game/wind-field-model.mjs';
import {walkingRoutes,walkingTransition} from '../../game/map-transitions.mjs';
const prog={lakeCrossed:true,earthResolved:true,front:true,windStoryFlags:7};
const cases=[
 ['lake',(s,soft)=>{s.userData.lakeFrontEntry=true;return buildLakeside(s,soft,true,false);},(x,z)=>lakeWalkable(x,z,.16,true), (p,u,v,d,s)=>stepLake(p,u,v,d,s.obstacles,true)],
 ['earth',(s,soft)=>buildEarthScene(s,'earth',soft), (x,z)=>earthWalkable('earth',x,z,.18,true),(p,u,v,d,s)=>walkEarth('earth',p,u,v,d,s.obstacles,true)],
 ['bridge-village',(s,soft)=>buildBridgeVillage(s,soft,null),bridgeVillageWalkable,(p,u,v,d,s)=>walkBridgeVillage(p,u,v,d,s.obstacles,true)],
 ['east-port',(s,soft)=>buildEastPort(s,soft,null),eastPortWalkable,(p,u,v,d,s)=>walkEastPort(p,u,v,d,s.obstacles,null)]
];
test('every local fenced land boundary is visible and solid, while existing gate transitions stay clear',()=>{
 for(const soft of [true,false])for(const [id,build,walkable,walk] of cases){
  const scene=new T.Scene(),stage=build(scene,soft);stage.setResolved?.(true);
  const boundary=scene.getObjectByName(id+'-local-boundary-fence');
  assert(boundary&&boundary.visible,id+' visible low fence');
  const segments=boundary.userData.localFenceSegments;
  assert(segments?.length>2,id+' authored segments');
  for(const {a,b} of segments){
   const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   assert(!walkable(x,z),id+' physical fence collision '+x+','+z);
  }
  for(const r of walkingRoutes(id,prog)){
   const mag=Math.hypot(...r.through),u=r.through[0]/mag,v=r.through[1]/mag,at=r.line??r.at;
   for(const side of [-.75,0,.75]){
    const t=side*r.halfWidth,p={x:at.x-u*.55-v*t,z:at.z-v*.55+u*t},from={...p};
    walk(p,u,v,.83,stage);
    assert.equal(walkingTransition(id,from,p,prog)?.id,r.id,JSON.stringify({id,soft,side,p}));
   }
  }
 }
});

test('east-port natural beach can be explored to dry shore, but water and boat departure remain unchanged',async()=>{
 const {eastPortLocalTerrain:windTerrain}=await import('../../game/wind-field-model.mjs');
 const {WIND_PIER}=await import('../../game/wind-field-model.mjs');
 const {EAST_PORT_GATE}=await import('../../game/east-port-layout.mjs');
 for(const soft of [true,false]){
  const stage=buildEastPort(new T.Scene(),soft,null),p={x:218.5,z:69.1};
  assert(walkEastPort(p,0,1,1.45,stage.obstacles)>1.44);
  assert(p.z>70&&windTerrain(p.x,p.z).shore>.32);
  assert(walkEastPort(p,0,-1,1.45,stage.obstacles)>1.44);
  assert(!eastPortWalkable(218.5,71.5));assert(!eastPortWalkable(218.5,72.5));
  assert(eastPortWalkable(EAST_PORT_GATE.inside.x,EAST_PORT_GATE.inside.z));
 }
});
test('old earth saves on a new gate wing move to nearby open ground without progress loss',async()=>{
 const {loadSuspend,SUSPEND_KEY}=await import('../../game/suspend.mjs');
 const {earthTerrainWalkable,earthLocalFenceSegments}=await import('../../game/earth-journey.mjs');
 const wing=earthLocalFenceSegments(true).find(({a,b})=>a.z===13.6&&b.z===13.6);
 assert(wing);const x=(wing.a.x+wing.b.x)/2,z=(wing.a.z+wing.b.z)/2;
 assert(earthTerrainWalkable('earth',x,z,.18,true));assert(!earthWalkable('earth',x,z,.18,true));
 const old={version:1,zone:'earth',x,z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100};
 const storage={getItem:k=>k===SUSPEND_KEY?JSON.stringify(old):null},slot=loadSuspend(storage);
 assert(slot);assert(earthWalkable('earth',slot.x,slot.z,.18,true));assert(Math.hypot(slot.x-x,slot.z-z)<1);
 assert.equal(slot.money,old.money);assert.deepEqual(slot.handled,old.handled);
});

test('Hashimori west treats steep side rock faces as natural boundaries, not fence sites',async()=>{
 const {bridgeLocalFenceSegments,bridgeVillageRockFaceWeight}=await import('../../game/wind-field-model.mjs');
 for(const [x,z] of [[177.5,119],[197.65,127.8]])assert.equal(bridgeVillageWalkable(x,z),false,'exposed rocky face');
 for(const {a,b} of bridgeLocalFenceSegments()){
  assert(a.z===130||a.z===108);assert.equal(a.z,b.z);assert(bridgeVillageRockFaceWeight((a.x+b.x)/2,a.z)<.66,'no rail on exposed cliff');
 }
 assert(bridgeVillageWalkable(185.65,129));assert(bridgeVillageWalkable(190.8,109));
});

test('old bridge-village cliff saves migrate onto the connected village, not an isolated shore pocket',async()=>{
 const {loadSuspend,SUSPEND_KEY}=await import('../../game/suspend.mjs');
 for(const at of [{x:177.5,z:119},{x:197.65,z:127.8}]){
  const old={version:1,zone:'bridge-village',...at,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100,settlementLayout:2};
  const r=loadSuspend({getItem:k=>k===SUSPEND_KEY?JSON.stringify(old):null});
  assert(r);assert.equal(r.zone,'bridge-village');assert.equal(r.money,100);assert.deepEqual(r.handled,old.handled);
  const q=[[0,0]],seen=new Set(),d=.2;let reached=false;
  for(let i=0;i<q.length;i++){
   const [x,z]=q[i],k=x+','+z;if(seen.has(k))continue;seen.add(k);const p={x:r.x+x*d,z:r.z+z*d};
   if(!bridgeVillageWalkable(p.x,p.z))continue;
   if(Math.hypot(p.x-186.7,p.z-117.6)<1){reached=true;break;}
   for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]){const n={...p};if(walkBridgeVillage(n,u,v,d,null,true)>.195)q.push([x+u,z+v]);}
  }
  assert(reached,'old save must reach village plaza: '+JSON.stringify(at));
 }
});
