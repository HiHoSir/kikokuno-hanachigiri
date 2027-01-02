import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {mountShoreWork,mountWindPierRope,LAKE_SHORE_WORK,EAST_SHORE_WORK} from '../../game/shore-work-props.mjs';
import {floorAt,grid,terrain,walkable,LAKE_ROOM_PLOTS,ROAD,PIER,lakeDoorViewClear,pierClearing,lakeAction} from '../../game/lakeside.mjs';
import {eastPortFloor,eastPortWalkable} from '../../game/wind-field-model.mjs';
import {EAST_PORT,EAST_PORT_GATE,EAST_PORT_HARBOR_GATE,eastPortPathDistance} from '../../game/east-port-layout.mjs';
import {INNER_PORTS} from '../../game/inner-sea-route.mjs';
import {buildObstacleIndex} from '../../game/walk-obstacles.mjs';
const points=line=>line.slice(1).flatMap((b,i)=>{const a=line[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.08);return Array.from({length:n+1},(_,j)=>({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}));});
const lakeHeight=(x,z)=>floorAt(x,z,grid(false)),portHeight=(x,z)=>eastPortFloor({x,z});
function footprint(p){const c=Math.cos(p.ry),s=Math.sin(p.ry);return [[0,0],[-.75,-.75],[-.75,.75],[.75,-.75],[.75,.75]].map(([u,v])=>({x:p.x+p.rx*u*c+p.rz*v*s,z:p.z-p.rx*u*s+p.rz*v*c}));}
test('lake shore work is above restored water; all existing approach centre lines and pier access uncovered',()=>{
 const scene=new T.Scene(),{root,bodies}=mountShoreWork(scene,LAKE_SHORE_WORK,lakeHeight,false),obstacles=buildObstacleIndex(bodies);
 assert.equal(root.children.filter(o=>o.name.startsWith('shore-work-')).length,3);
 for(const p of LAKE_SHORE_WORK){
  assert(lakeDoorViewClear(p.x,p.z,Math.min(p.rx,p.rz)));
  for(const q of footprint(p))assert(lakeHeight(q.x,q.z)>1.04,'no new prop in restored water');
  assert(!pierClearing(p.x,p.z,Math.min(p.rx,p.rz)+.12));
  assert(obstacles.blocks(p.x+2,p.z,p.x,p.z,.16),'solid mesh only');
 }
 const lines=[ROAD.map(([x,z])=>({x,z})),...LAKE_ROOM_PLOTS.map(p=>p.path.map(([x,z])=>({x,z}))),[{x:-1.6,z:PIER.z},{x:PIER.end,z:PIER.z}]];
 for(const line of lines)for(const q of points(line))if(walkable(q.x,q.z,.16,false)||walkable(q.x,q.z,.16,true))assert(!obstacles.blocks(q.x,q.z,q.x,q.z,.16),JSON.stringify(q));
 const at={x:PIER.end-.48,z:PIER.z};
 assert.equal(lakeAction(at,true,null,true)?.id,'boat-cross');
});
test('port hull and supporting objects are local decoration, no existing house approach/gate path blocks',()=>{
 const scene=new T.Scene(),{root,bodies}=mountShoreWork(scene,EAST_SHORE_WORK,portHeight,false),obstacles=buildObstacleIndex(bodies);
 assert.equal(root.children.filter(o=>o.name==='shore-work-repair').length,1);
 for(const p of EAST_SHORE_WORK){
  assert(eastPortPathDistance(p)>1.2);
  for(const q of footprint(p))assert(eastPortWalkable(q.x,q.z,.08,null),'prop is within original walkable land');
 }
 for(const line of EAST_PORT.paths)for(const q of points(line))if(eastPortWalkable(q.x,q.z,.16,null))assert(!obstacles.blocks(q.x,q.z,q.x,q.z,.16),JSON.stringify(q));
 for(const gate of [EAST_PORT_GATE,EAST_PORT_HARBOR_GATE])for(const p of [gate.inside,gate.exit])assert(!obstacles.blocks(p.x,p.z,p.x,p.z,.18));
 const rope=mountWindPierRope(scene,INNER_PORTS.wind.pier);
 assert.equal(rope.name,'wind-pier-landward-mooring-rope');assert(!rope.name.includes('boat'));
 rope.geometry.computeBoundingBox();assert(rope.geometry.boundingBox.max.y<INNER_PORTS.wind.pier.y+.1);
 const num=root.children.filter(o=>o.name.startsWith('shore-work-')).reduce((n,o)=>n+o.geometry.attributes.position.count/3,0);
 assert(num<14000,'limited decoration geometry: '+num);
});
test('new model geometry is finite and grounds share the normal scene floor',()=>{
 for(const [rows,f] of [[LAKE_SHORE_WORK,lakeHeight],[EAST_SHORE_WORK,portHeight]]){
  const scene=new T.Scene(),{root}=mountShoreWork(scene,rows,f,true);
  let triangles=0;
  for(const [i,p] of rows.entries()){
   const m=root.children[i*2];assert.equal(m.position.y,f(p.x,p.z));assert.equal(m.rotation.y,p.ry);
   const a=m.geometry.attributes.position.array;assert(a.every(Number.isFinite));
   assert(m.geometry.boundingBox.min.y>-.35);assert(m.geometry.boundingBox.max.y<1.35);
   triangles+=a.length/9;
  }
  assert(triangles<18000,'bounded new triangles: '+triangles);
 }
});
