import test from 'node:test';
import assert from 'node:assert/strict';
import {data,targets,coreRoute,center,canEdge,dirs,dry,openCell} from '../../prototypes/current/dist/world-study/hanamusubi.mjs';
import {islandPoint,islandCell,ISLAND_GATE,ISLAND_START,ISLAND_LANDMARKS,islandWalkable,stepIsland,islandHeight,islandAction,islandPose,ISLAND_BRIDGE,ISLAND_STAIRS,ISLAND_YAW,stairTread} from '../../game/hanagasumino-return.mjs';
import {buildHanagasumino} from '../../game/hanagasumino-return-scene.mjs';
import * as T from '../../game/assets/three.mjs';

// Canonical coordinates and relative placement survive conversion without an invented road network.
test('return island uses every original landmark and shrine touch',()=>{
 for(const [key,t] of Object.entries(targets)){
  assert.deepEqual(islandCell(...Object.values(ISLAND_LANDMARKS[key].at)),t.cell);
  assert.equal(ISLAND_LANDMARKS[key].name,t.name);
  assert.deepEqual(ISLAND_LANDMARKS[key].at,islandPoint(...t.at));
 }
 assert.deepEqual(ISLAND_GATE,ISLAND_LANDMARKS.shrine.at);
 assert(islandWalkable(ISLAND_START.x,ISLAND_START.z));
 assert.equal(islandAction(ISLAND_GATE)?.id,'island-mirror');
 assert(Math.abs(Math.hypot(...ISLAND_START.face)-1)<1e-8);
 assert(ISLAND_LANDMARKS.home.at.z>ISLAND_LANDMARKS.shrine.at.z);
 assert(ISLAND_LANDMARKS.shiomachi.at.x>ISLAND_LANDMARKS.shrine.at.x);
});

test('original open centers retain access; deep water remains closed',()=>{
 for(let j=0;j<80;j++)for(let i=0;i<80;i++){
  const p=islandPoint(...center([i,j]));
  if(openCell(i,j)) assert(islandWalkable(p.x,p.z),`open canonical center ${i},${j}`);
  if(!dry(i,j)&&!(data.bridge.some(b=>b[0]===i&&b[1]===j))) assert(!islandWalkable(p.x,p.z));
 }
 const p=islandPoint(...center([20,42]));
 assert(!islandWalkable(p.x,p.z));
});

test('shrine can walk to each original eastern landmark and western tunnel route',()=>{
 for(const key of ['home','homePort','shiomachi','kozuene','originalForest','falls','tunnelEast','cave']){
  verifyRoute(targets.shrine.cell,targets[key].cell);
 }
 for(const key of ['hotspring','fox']) verifyRoute(targets.tunnelWest.cell,targets[key].cell);
 function verifyRoute(a,b){
  const path=coreRoute(a,b);assert(path);
  let p=islandPoint(...center(path[0]));
  for(const cell of path.slice(1)){
   const q=islandPoint(...center(cell)),dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
   const walked=stepIsland(p,dx/len,dz/len,len);
   assert(walked>len-.001,`stuck ${a}->${b} at ${cell}`);
   assert(Math.hypot(p.x-q.x,p.z-q.z)<1e-5);
   assert(islandHeight(p.x,p.z)>-1);
  }
 }
});

test('camera is portrait-safe and both tunnel mouths have explicit reciprocal destination',()=>{
 const east=islandAction(ISLAND_LANDMARKS.tunnelEast.at);
 const west=islandAction(ISLAND_LANDMARKS.tunnelWest.at);
 assert(east&&west);assert.deepEqual(east.destination,ISLAND_LANDMARKS.tunnelWest.at);
 assert.deepEqual(west.destination,ISLAND_LANDMARKS.tunnelEast.at);
 for(const aspect of [.46,1.77]){
  const p=islandPose(ISLAND_START,islandHeight(ISLAND_START.x,ISLAND_START.z),aspect);
  assert(p.eye.every(Number.isFinite)&&p.focus.every(Number.isFinite));
 }
});

test('actual island scene has no missing route geometry or water-bridge mismatch',()=>{
 const scene=new T.Scene(),s=buildHanagasumino(scene,true,true,false);
 assert(s.height&&s.obstacles&&s.update);
 assert(s.obstacles.size>4);
 const pos=islandPoint(...center(data.bridge[0]));
 assert(islandWalkable(pos.x,pos.z));
 assert.equal(s.height(pos.x,pos.z),ISLAND_BRIDGE.y);
 assert(!s.obstacles.blocks(ISLAND_GATE.x,ISLAND_GATE.z,ISLAND_GATE.x,ISLAND_GATE.z,.16));
 const p={x:ISLAND_START.x,z:ISLAND_START.z};
 assert(!s.obstacles.blocks(p.x,p.z,p.x,p.z,.16));
 s.update(1,false,null,p);
 assert(scene.getObjectByName('hanagasumino-return-land'));
 assert(scene.getObjectByName('hanagasumino-return-water'));
 assert(scene.getObjectByName('hanagasumino-water-mirror'));
 assert(scene.getObjectByName('hanagasumino-canonical-stone-stairs'));
 assert(scene.getObjectByName('hanagasumino-canonical-waterfall'));
 assert.equal(ISLAND_STAIRS.length,7);
 for(const stairs of ISLAND_STAIRS){
  for(let i=0;i<stairs.n;i++){
   const z=stairs.z0+(i+.5)*(stairs.z1-stairs.z0)/stairs.n;
   assert.equal(islandHeight(stairs.x,z),stairTread(stairs,i));
   if(i)assert(Math.abs(stairTread(stairs,i)-stairTread(stairs,i-1))<=.211);
  }
 }
 // Real rendered solids, not only the canonical logical route.
 function reachable(a){
  const q=[a],been=new Set([a.join()]);
  for(let i=0;i<q.length;i++)for(const d of dirs){
   const c=q[i],b=[c[0]+d[0],c[1]+d[1]],key=b.join();
   if(been.has(key)||!canEdge(c,b))continue;
   const p=islandPoint(...center(c)),t=islandPoint(...center(b)),dx=t.x-p.x,dz=t.z-p.z,n=Math.hypot(dx,dz);
   if(stepIsland(p,dx/n,dz/n,n,s.obstacles)>=n-.001){q.push(b);been.add(key);}
  }
  return been;
 }
 const east=reachable(targets.shrine.cell),west=reachable(targets.tunnelWest.cell);
 for(const key of ['home','homePort','shiomachi','kozuene','originalForest','falls','cave','tunnelEast'])assert(east.has(targets[key].cell.join()),key);
 for(const key of ['hotspring','fox'])assert(west.has(targets[key].cell.join()),key);
});
