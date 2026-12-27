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
 for(const p of OVERLAND_ROAD)assert.ok(overlandWalkable(p[0],p[1]),JSON.stringify(p));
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

test('western world landmark gate posts, fences and kiln match solid footprints while entrances remain open',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildOverland}=await import('../../game/overland-scene.mjs');
 const {EARTH_WORLD_GATE,EARTH_WORLD_NORTH}=await import('../../game/earth-journey.mjs');
 const stage=buildOverland(new T.Scene(),true,true);stage.setResolved(true);
 for(const [x,z] of [
  [EARTH_WORLD_GATE.x+2.1,EARTH_WORLD_GATE.z-2.1],
  ...[-1,1].flatMap(s=>Array.from({length:8},(_,i)=>[VILLAGE_GATE.x+s*(1.2+i*.27),-16.33-.13*i])),
  ...[-1,1].map(s=>[VILLAGE_GATE.x+s*1.05,VILLAGE_GATE.z]),
  ...[-1,1].map(s=>[EARTH_WORLD_NORTH.x+s*.98,EARTH_WORLD_NORTH.z])
 ])assert.ok(stage.obstacles.blocks(x,z+.8,x,z,.16),JSON.stringify({x,z}));
 for(const [gate,width] of [[VILLAGE_GATE,.52],[EARTH_WORLD_NORTH,.26]])for(const offset of [-width,0,width]){
  const p={x:gate.x+offset,z:gate.z+.70},q={x:gate.x+offset*.45,z:gate.z-.30};
  const d=Math.hypot(q.x-p.x,q.z-p.z);
  assert.ok(walkOverland(p,(q.x-p.x)/d,(q.z-p.z)/d,d,stage.obstacles,true)>d-.001,JSON.stringify(q));
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.001);
 }
});
