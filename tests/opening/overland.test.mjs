import {test} from 'node:test';
import assert from 'node:assert/strict';
import {travelOptions,travelAt,overlandWalkable,walkOverland,OVERLAND_START,VILLAGE_GATE,PASS_GATE,LOCAL_START,LOCAL_GATE,OVERLAND_ROAD,lookOverland,OVERLAND_YAW} from '../../game/overland.mjs';
import {walkable} from '../../game/lakeside.mjs';
test('field travel only links to the overworld, not directly to the village',()=>{
 assert.equal(travelOptions('field').find(x=>x.id==='ridge-enter').map,'world');
 assert.equal(travelOptions('field').some(x=>x.map==='lake'),false);
 assert.equal(travelOptions('world').find(x=>x.id==='village-enter').map,'lake');
 assert.equal(travelAt('world',OVERLAND_START,true),undefined);
 assert.equal(travelAt('world',VILLAGE_GATE,true).map,'lake');
 assert.equal(travelAt('world',PASS_GATE,true).map,'field');
 assert.equal(travelAt('lake',LOCAL_GATE,true).map,'world');
 assert.equal(travelAt('lake',LOCAL_START,true),undefined);
 assert.ok(walkable(LOCAL_START.x,LOCAL_START.z));
 for(const zone of ['field','world','lake'])for(const x of travelOptions(zone)){
  assert.equal(travelAt(x.map,x.position,true),undefined);
 }
});
test('the road can be walked from end to end and the lake and sea cannot be walked across',()=>{
 for(const p of OVERLAND_ROAD.slice(0,-1))assert.ok(overlandWalkable(p[0],p[1]),JSON.stringify(p));
 assert.equal(overlandWalkable(...OVERLAND_ROAD.at(-1)),false,'miniature village road ends at the entry contact, not inside the footprint');
 assert.equal(overlandWalkable(6,-15),false);
 assert.equal(overlandWalkable(-21,21),false);
 const p={...OVERLAND_START};
 assert.ok(walkOverland(p,0,-1,2)>.95);
 assert.ok(p.z<OVERLAND_START.z-1);
});
test('the walking camera opens beyond a shoulder view at the same character size',()=>{
 for(const aspect of [.53,2.2]){
  const p=lookOverland(OVERLAND_START,1,aspect);
  assert.ok(p.eye[1]>14);
  assert.ok(p.focus[2]<p.eye[2]&&OVERLAND_YAW<0);
 }
});
test('actual rendered field props leave the village, mountain gate and headland reachable in both renderers',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildOverland}=await import('../../game/overland-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildOverland(scene,soft,true);
  const q=[{...OVERLAND_START}],visited=new Set(),found=new Set(),d=.54;
  for(let i=0;i<q.length&&found.size<3;i++){
   const p=q[i],cross=travelAt('world',p,true);if(cross)found.add(cross.id);
   if(Math.hypot(p.x+12.4,p.z-3.08)<.63)found.add('headland');
   for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const k=[Math.round((p.x-OVERLAND_START.x)/d)+x,Math.round((p.z-OVERLAND_START.z)/d)+z].join(',');
    if(visited.has(k))continue;const next={...p};
    if(walkOverland(next,x,z,d,stage.obstacles)>d-.01){q.push(next);visited.add(k);}
   }
  }
  assert.deepEqual([...found].sort(),['headland','overland-return','village-enter'],JSON.stringify({soft}));
  const p=VILLAGE_GATE, ray=new T.Raycaster(new T.Vector3(p.x,40,p.z),new T.Vector3(0,-1,0));
  const [ground]=ray.intersectObjects(scene.children.filter(o=>o.userData.surface),false);
  assert.ok(Math.abs(ground.point.y-stage.height(p.x,p.z))<.0001);
 }
});

test('western world settlement gates and continuous perimeters render on the same shared footprint, while entrances and actual eastern road remain open',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildOverland}=await import('../../game/overland-scene.mjs');
 const {EARTH_FIELD_SITE,LAKE_FIELD_SITE,fieldSettlementFenceSegments}=await import('../../game/field-settlement.mjs');
 const {NEXT_ROAD}=await import('../../game/overland.mjs');
 const {walkingRoutes,walkingTransition}=await import('../../game/map-transitions.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildOverland(scene,soft,true);stage.setResolved(true);
  for(const site of [EARTH_FIELD_SITE,LAKE_FIELD_SITE]){
   assert(scene.getObjectByName(site.id+'-field-fence'));assert(scene.getObjectByName(site.id+'-field-entrance'));
   for(const {a,b} of fieldSettlementFenceSegments(site))for(let t=.1;t<1;t+=.1){
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;assert.equal(overlandWalkable(x,z,.16,false,true),false,site.id+' boundary');
   }
   for(const p of [...site.houses,...(site.feature?[site.feature]:[])])assert.equal(overlandWalkable(p.x,p.z,.16,false,true),false,site.id+' structure');
  }
  assert(!scene.getObjectByName('earth-north-fallen-clay'));
  const progress={lakeCrossed:true,earthResolved:true,front:true};
  for(const r of walkingRoutes('world',progress).filter(q=>q.id==='village-enter'||q.id==='earth-enter')){
   const n=Math.hypot(...r.through),u=r.through[0]/n,v=r.through[1]/n;
   for(const side of [-.75,0,.75]){
    const s=side*r.halfWidth,p={x:r.at.x-u*.55-v*s,z:r.at.z-v*.55+u*s},from={...p};
    walkOverland(p,u,v,.83,stage.obstacles,true);
    assert.equal(walkingTransition('world',from,p,progress)?.id,r.id,JSON.stringify({soft,id:r.id,side,p}));
   }
  }
  // Actual scene obstacle index as well as the base terrain/area model
  // must leave the existing eastern road continuously walkable.
  let p={x:NEXT_ROAD[0][0],z:NEXT_ROAD[0][1]};
  for(const [x,z] of NEXT_ROAD.slice(1)){
   const d=Math.hypot(x-p.x,z-p.z),dx=(x-p.x)/d,dz=(z-p.z)/d;
   assert.ok(walkOverland(p,dx,dz,d,stage.obstacles,true)>d-.01,JSON.stringify({x,z,p,soft}));
  }
 }
});
