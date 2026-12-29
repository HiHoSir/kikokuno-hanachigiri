import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldTerrain,fieldWalkable,FIELD_ROAD,LOOKOUT,stepField,SHORE_LEVEL} from '../../game/northeast-field.mjs';
import {geography,overlandWalkable,OVERLAND_ROAD,restoreOverlandPosition,walkOverland,SEA} from '../../game/overland.mjs';
import {regionalGroundSample} from '../../game/sawane-regional-art.mjs';
import {SUSPEND_KEY,loadSuspend} from '../../game/suspend.mjs';

test('exposed steep regional bedrock is solid, but existing road centre lines remain walkable',()=>{
 for(const [area,walk,x,z] of [['field',fieldWalkable,-6.5,-13.5],['field',fieldWalkable,18,-12],['world',overlandWalkable,3,-28],['world',overlandWalkable,3.5,-28],['world',overlandWalkable,1.5,14.5],['world',overlandWalkable,-18,10.5]]){
  assert(regionalGroundSample(area,x,z).rock>.66,area+' must actually display exposed rock');
  assert.equal(walk(x,z),false,area+' exposed rock');
 }
 for(const points of [FIELD_ROAD.slice(1),LOOKOUT])for(const [x,z] of points)assert(fieldWalkable(x,z),'retained foothill route '+x+','+z);
 for(const [x,z] of OVERLAND_ROAD.slice(0,-1))assert(overlandWalkable(x,z),'retained western road '+x+','+z);
});

test('dry gentle coast is walkable without opening underwater routes',()=>{
 for(const [x,z] of [[-16,10.5],[-15,10.5],[-14,10.5]]){
  assert(fieldTerrain(x,z).y>SHORE_LEVEL+.28);assert(fieldWalkable(x,z),'foothill dry beach');
 }
 assert(!fieldWalkable(-15,15.5));
 for(const [x,z] of [[63.5,-.5],[63,0],[62.5,.5]]){
  assert(geography(x,z,false,true).y>SEA+.28);assert(overlandWalkable(x,z,.16,false,true),'world dry beach');
 }
 assert(!overlandWalkable(64.5,.5,.16,false,true),'ocean');
 assert(!overlandWalkable(6,-15,.16,false,true),'lake');
 assert(!overlandWalkable(63,0,.16,false,false),'unresolved crack stays closed');
});

test('older saves on newly solid surfaces resume nearby rather than disappearing',()=>{
 const old={x:-6.5,z:-13.5},record={zone:'field',...old,face:[.6,-.8],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,combatVitals:{hp:21,mp:5},version:1};
 const disk={getItem:k=>k===SUSPEND_KEY?JSON.stringify(record):null};
 const slot=loadSuspend(disk);
 assert(slot);assert(fieldWalkable(slot.x,slot.z));assert(Math.hypot(slot.x-old.x,slot.z-old.z)>0&&Math.hypot(slot.x-old.x,slot.z-old.z)<3);
 assert.deepEqual(slot.combatVitals,record.combatVitals);
 const p=restoreOverlandPosition(3,-28,false,false);
 assert(p);assert(overlandWalkable(p.x,p.z));assert(Math.hypot(p.x-3,p.z+28)>0&&Math.hypot(p.x-3,p.z+28)<3);
});

test('actual terrain and prop collision allow outward and return beach walks in both renderers',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 for(const soft of [true,false]){
  const field=buildNorthEastField(new T.Scene(),soft,true),a={x:-15,z:9};
  assert(stepField(a,0,1,1.5,field.obstacles)>1.49);assert(fieldTerrain(a.x,a.z).type==='shore');
  assert(stepField(a,0,-1,1.5,field.obstacles)>1.49);
  const world=buildOverland(new T.Scene(),soft,true);world.setResolved(true);const b={x:60,z:0};
  assert(walkOverland(b,1,0,3,world.obstacles,true)>2.99);assert(geography(b.x,b.z,false,true).s<1.8);
  assert(walkOverland(b,-1,0,3,world.obstacles,true)>2.99);
 }
});
