import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGES,LANDING,HAMLET,STONE,OBSERVE,RIDGE,returnFromLake,enterLake,lakeReturn,lakeCrossing,terrain,walkable,streamZ,flow,stepLake} from '../../game/lakeside.mjs';
import {fieldWalkable} from '../../game/northeast-field.mjs';
test('ridge passage is walkable in both directions and does not bounce',()=>{
 assert.ok(fieldWalkable(enterLake.x,enterLake.z));
 assert.ok(fieldWalkable(returnFromLake.x,returnFromLake.z));
 assert.equal(lakeCrossing('field',returnFromLake),false);
 assert.equal(lakeCrossing('field',enterLake),true);
 assert.equal(lakeCrossing('lake',LANDING),false);
 assert.equal(lakeCrossing('lake',lakeReturn),true);
});
test('bridges cross the real creek; other creek crossings and the lake are solid',()=>{
 assert.ok(walkable(-6,streamZ(-6)));
 assert.ok(walkable(-14,streamZ(-14)));
 assert.ok(!walkable(-11,streamZ(-11)));
 assert.ok(!walkable(14,-28));
 assert.ok(flow(-7)>0&&flow(0)<0&&flow(5)>0);
 assert.ok(terrain(RIDGE.x,RIDGE.z).y>terrain(HAMLET.x,HAMLET.z).y+2);
});
test('all POIs and both bridges are connected using real prop bodies and movement',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {readFile}=await import('node:fs/promises');
 const buffer=await readFile(new URL('../../game/assets/valley-elder-m-astra.bin',import.meta.url));
 const geometry=decodeElder(Uint8Array.from(buffer).buffer);
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildLakeside(scene,soft,true,true,{farmer:geometry}),hits=new Set(),seen=new Set(),q=[{...LANDING}],d=.45, goals=[RIDGE,HAMLET,STONE,OBSERVE,lakeReturn,{x:-6,z:streamZ(-6)},{x:-14,z:streamZ(-14)}];
  for(let i=0;i<q.length&&hits.size<goals.length;i++){
   const p=q[i];goals.forEach(({x,z},j)=>{if(Math.hypot(p.x-x,p.z-z)<(j===4?.6:.66))hits.add(j);});
   for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const k=[Math.round((p.x-LANDING.x)/d)+x,Math.round((p.z-LANDING.z)/d)+z].join();
    if(seen.has(k))continue;const next={...p};if(stepLake(next,x,z,d,stage.obstacles)>d-.012){seen.add(k);q.push(next);}
   }
  }
  assert.equal(hits.size,goals.length,JSON.stringify({soft,hits:[...hits]}));
  const solids=scene.children.filter(o=>o.userData.surface||o.name==='lakeside-structures');
  for(const b of BRIDGES)for(const delta of [-1.42,.05,1.40]){
   const z=b.z+delta,ray=new T.Raycaster(new T.Vector3(b.x,10,z),new T.Vector3(0,-1,0));
   const landing=ray.intersectObjects(solids,false).at(0);
   assert.ok(landing&&Math.abs(landing.point.y-stage.height(b.x,z))<.007);
  }
 }
});
