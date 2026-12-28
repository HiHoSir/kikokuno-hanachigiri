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
   if(!g.userData.interiorWall.cutaway&&['side','window-wall','shoji','plaster','front'].includes(kind))assert.ok(h>=2,JSON.stringify({room:plan.id,kind,h}));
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

test('fixed-view rooms cut away only the outer camera-side wall, retaining the actual boundary and interior partitions',()=>{
 for(const plan of Object.values(plans)){
  const applicable=plan.walls.filter(([x,z,X,Z,k])=>z===Z&&k!=='rail');
  const front=Math.max(...applicable.map(w=>w[1]));
  const scene=new T.Scene();lightRoom(scene);buildInterior(scene,plan);
  let removed=0;
  for(const [i,w] of plan.walls.entries()){
   const g=scene.getObjectByName(plan.id+'-interior-wall-'+i);
   const outer=w[1]===front&&w[3]===front&&w[4]!=='rail';
   assert.equal(Boolean(g.userData.interiorWall.cutaway),outer,plan.id+' wall '+i);
   if(outer){
    const box=new T.Box3().setFromObject(g);
    assert.ok(box.max.y-box.min.y<=.09,'only ground level edging remains: '+plan.id);
    removed++;
   }
  }
  assert.ok(removed>0,plan.id);
  const doorway=plan.exit;
  assert.ok(plan.path(...plan.spawn,(doorway[0]+doorway[1])/2,doorway[2]+1).length,plan.id+' exit remains accessible');
 }
 const p=plans['sawane-home'];
 // Both absent front-wall spans remain solid while the actual openings
 // can be crossed from the dirt floor or living room.
 for(const x of [215,550]){const q={x,y:442};p.move(q,0,70);assert.ok(q.y<468);}
 for(const x of [125,380]){const q={x,y:442};p.move(q,0,48);assert.ok(q.y>468);}
});

test('actual bedroom lintel fades only while it obscures the head and then returns',()=>{
 const plan=plans['sawane-home'],scene=new T.Scene();
 lightRoom(scene);const stage=buildInterior(scene,plan);
 const frame=scene.getObjectByName('sawane-home-interior-doorframe-bedroom');
 assert.ok(frame,'the doorway must be an independently managed scenery group');
 const body=frame.children.filter(o=>o.isMesh);
 assert.ok(body.length);
 const [x,z]=toWorld(plan,380,155),y=plan.level(380,155)*plan.scale;
 const camera=new T.OrthographicCamera(-4,4,4,-4,.05,85);
 const yaw=.245,eye=new T.Vector3(x+Math.sin(yaw)*18,y+.42+16,z-.4+Math.cos(yaw)*18);
 camera.position.copy(eye);camera.lookAt(x,y+.42,z-.4);camera.updateMatrixWorld();
 stage.update(1,{x,y,z},camera);
 assert.ok(body.every(m=>m.material.transparent&&m.material.opacity<.6),'whole occluding frame fades');
 const [X,Z]=toWorld(plan,477,340);
 for(let i=0;i<12;i++)stage.update(2+i*.1,{x:X,z:Z},camera);
 assert.ok(body.every(m=>!m.material.transparent&&m.material.opacity===1),'restores away from player');
});

test('Sawane interior renders no duplicate veranda or stairs beyond the shoji threshold',()=>{
 const plan=plans['sawane-home'],scene=new T.Scene();buildInterior(scene,plan);scene.updateMatrixWorld(true);
 for(const [x,z] of [[377,530],[390,585],[390,610],[600,530]]){
  const [X,Z]=toWorld(plan,x,z);
  const ray=new T.Raycaster(new T.Vector3(X,1,Z),new T.Vector3(0,-1,0),.01,2);
  assert.equal(ray.intersectObjects(scene.children,true).length,0,'no rendered outside support '+x+','+z);
 }
});

test('all hosted interiors default to the approved common exploration camera, legacy only in explicit QA study',async()=>{
 const view=await import('../../game/interior-view.mjs');
 assert.equal(typeof view.useSharedInteriorView,'function','the common room view decision must have one entry point');
 for(const query of ['', '?roomView=legacy', '?qa=1', '?qa=1&roomView=shared', '?roomView=unknown']){
  assert.equal(view.useSharedInteriorView(true,query),true,query);
  assert.equal(view.useSharedInteriorView(false,query),false,'standalone archival study unchanged');
 }
 assert.equal(view.useSharedInteriorView(true,'?qa=1&roomView=legacy'),false);
 const parent=readFileSync(new URL('../../game/lake-rooms.mjs',import.meta.url),'utf8');
 const inner=readFileSync(new URL('../../prototypes/current/dist/lake-interior-3d/main.mjs',import.meta.url),'utf8');
 assert.match(inner,/useSharedInteriorView\(Boolean\(live\),params\)/);
 assert.match(parent,/roomView=parentParams.get\('roomView'\)/);
 assert.match(parent,/\['shared','legacy'\].includes\(roomView\)/);
});
