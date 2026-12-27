import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makePlans,toWorld} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {buildInterior,lightRoom} from '../../prototypes/current/dist/lake-interior-3d/scene.mjs';
import {localExplorationPose} from '../../game/walking-camera.mjs';
import {relativeMotion,initialYaw} from '../../game/view.mjs';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url),'utf8')),plans=makePlans(d.fish,d);

test('actual side walls and interior partitions have human-height surfaces, not decorative waistboards',()=>{
 for(const plan of Object.values(plans)){
  const scene=new T.Scene();lightRoom(scene);buildInterior(scene,plan);
  const groups=[];scene.traverse(o=>{if(o.userData.interiorWall)groups.push(o);});
  assert.equal(groups.length,plan.walls.length,plan.id);
  for(const g of groups){const {kind}=g.userData.interiorWall,box=new T.Box3().setFromObject(g),h=box.max.y-box.min.y;
   if(['side','window-wall','shoji','plaster','front'].includes(kind))assert.ok(h>=2,JSON.stringify({room:plan.id,kind,h}));
   if(kind==='fusuma')assert.ok(h>=1.7&&h<2.2,JSON.stringify({kind,h}));
   if(kind==='rail')assert.ok(h<1.1&&h>.5,kind);
  }
 }
});

test('structural posts do not cross window openings including the fisherman window',async()=>{
 const {interiorWindowPosts}=await import('../../game/interior-structure.mjs');
 for(const p of Object.values(plans))for(const wall of p.walls.filter(w=>w[4]==='window-wall')){
  const posts=interiorWindowPosts(p,wall);
  for(const j of posts)for(const win of p.windows){
   const x=wall[0]+(wall[2]-wall[0])*j;
   assert.ok(x+.09/p.scale<=win.x||x-.09/p.scale>=win.x+win.w,JSON.stringify({room:p.id,window:win,post:x}));
  }
  assert.equal(posts[0],0);assert.equal(posts.at(-1),1);
  // Verify the rendered window wall carries the actual same support locations.
  const scene=new T.Scene();buildInterior(scene,p);
  const group=scene.getObjectByName(p.id+'-interior-wall-'+p.walls.indexOf(wall));assert.ok(group);
  assert.deepEqual(group.userData.interiorWall.posts,posts);
 }
});

test('hosted rooms bind the exact shared local walking pose and orientation-relative movement',async()=>{
 const {interiorWalkingPose,interiorWalkingInput}=await import('../../game/interior-view.mjs');
 const h=(x,z)=>.3+.05*x-.02*z;
 for(const a of [393/852,852/393])for(const p of [{x:0,z:0},{x:2.4,z:-1.3}]){
  assert.deepEqual(interiorWalkingPose(p,h,a),localExplorationPose(p,h,a));
  assert.deepEqual(interiorWalkingInput(0,-1),relativeMotion(0,-1,initialYaw));
  assert.deepEqual(interiorWalkingInput(1,0),relativeMotion(1,0,initialYaw));
 }
 const source=readFileSync(new URL('../../prototypes/current/dist/lake-interior-3d/main.mjs',import.meta.url),'utf8');
 assert.match(source,/interiorWalkingPose\(\{x:X,z:Z\}/);
 assert.match(source,/interiorWalkingInput\(input.x,input.z\)/);
});
