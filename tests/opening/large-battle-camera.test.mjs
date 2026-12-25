import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as camera from '../../game/field-combat-plan.mjs';
import {createEncounterActor} from '../../game/opening-encounter-actor.mjs';

const hero={x:-29.2,y:3.14,z:1.85},foe={x:-29.4,y:2.35,z:-1.12};
const base={eye:[-31,6.7,8],focus:[-28,4.6,-2],fov:59};
const points=[...[-31.5,-26.8].flatMap(x=>[2.30,5.5].flatMap(y=>[-4.1,-1.3].map(z=>[x,y,z])))];
const heroPoints=[...[-29.55,-28.85].flatMap(x=>[3.14,4.8].flatMap(y=>[1.5,2.2].map(z=>[x,y,z])))];
const args={base,hero,foe,height:()=>3,blocked:()=>false,progress:1,foeFraming:points};
function projected(p,shot,aspect){
 const c=new T.PerspectiveCamera(shot.fov,aspect,.09,160);c.position.fromArray(shot.eye);c.lookAt(...shot.focus);c.updateMatrixWorld();
 return new T.Vector3(...p).project(c);
}
test('large 3D combatants fit both sides of the same wide shot in portrait and landscape',()=>{
 for(const aspect of [.462,2.16])for(const mode of ['enter','attack','enemy','guard']){
  const shot=camera.fieldCombatShot({...args,aspect,mode,leap:mode==='attack'});
  for(const p of [...points,...heroPoints]){
   const v=projected(p,shot,aspect);
   assert.ok(Math.abs(v.x)<.95&&Math.abs(v.y)<.95,mode+' '+aspect+' '+JSON.stringify(v.toArray()));
  }
 }
});
test('battle cuts depend on the phase, not on enemy identity',()=>{
 for(const phase of ['heroCast','useItem','win'])assert.equal(camera.fieldBattleCut(phase),'hero');
 for(const phase of ['enter','ready','attack','enemy','guard','lose','leave'])assert.equal(camera.fieldBattleCut(phase),'wide');
});
test('a 3D enemy provides real model bounds, rather than a dedicated camera pose',()=>{
 const actor=createEncounterActor('mizuchi',null,true);
 assert.ok(actor.framingBounds?.isBox3);
 assert.ok(actor.framingBounds.max.x-actor.framingBounds.min.x>4);
 assert.ok(actor.framingBounds.max.y-actor.framingBounds.min.y>2.5);
 actor.dispose();
});

test('a map without architecture bounds can still choose a finite fitted camera',()=>{
 const shot=camera.fieldCombatShot({...args,foeFraming:points.map(p=>[...p]),aspect:.462,mode:'enemy',blocked:()=>undefined});
 assert.ok(shot.eye.every(Number.isFinite));
});

test('encounters with a large required separation back up only on traversable terrain',()=>{
 const start={x:0,z:4.8},center={x:0,z:0};
 const move=(p,dx,dz,len)=>{
  const x=p.x+dx*len,z=p.z+dz*len;
  if(z>6.4||Math.abs(x)>1)return 0;
  p.x=x;p.z=z;return len;
 };
 const p=camera.encounterRetreat(start,center,6.25,move);
 assert.ok(Math.hypot(p.x,p.z)>=6.20);
 assert.ok(p.z<=6.4);
 assert.deepEqual(start,{x:0,z:4.8});
 const blocked=camera.encounterRetreat(start,center,6.25,()=>0);
 assert.deepEqual(blocked,start);
});
test('a wider encounter can still leap to a safe landing without changing a normal jump',async()=>{
 const {jumpAttackPose,jumpBattleTiming}=await import('../../game/field-jump-attack.mjs');
 const t=jumpBattleTiming.attack.land;
 assert.equal(jumpAttackPose(t,3.7,2.26).distance,2.26);
 assert.ok(jumpAttackPose(t,4.5,2.7).distance>2.55);
 assert.ok(jumpAttackPose(t,4.5,2.7).distance<=2.7);
});

test('the actual lake bank permits a 6.2m center distance from every reachable investigation position',async()=>{
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {MIZUCHI_LOOK,MIZUCHI_POOL,stepLake,walkable}=await import('../../game/lakeside.mjs');
 const scene=new T.Scene();Object.assign(scene.userData,{lakeFrontEntry:true,lakeCarpentry:true,lakeExteriors:true,lakeJoinery:true,lakeInnDetail:true,sawaneRegional:true,natureCraft:true});
 const stage=buildLakeside(scene,true,true,false);
 const move=(p,u,v,len)=>stepLake(p,u,v,len,stage.obstacles,false);
 for(let a=-1;a<=1;a+=.25)for(let b=-1;b<=1;b+=.25){
  const p={x:MIZUCHI_LOOK.x+a,z:MIZUCHI_LOOK.z+b};if(Math.hypot(a,b)>=MIZUCHI_LOOK.r||!walkable(p.x,p.z))continue;
  const target=camera.encounterRetreat(p,MIZUCHI_POOL,6.25,move),q={...p};
  for(let k=0;k<100;k++){const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);if(d<.035)break;if(move(q,dx/d,dz/d,Math.min(.05,d))<.0001)break;}
  assert.ok(Math.hypot(q.x-MIZUCHI_POOL.x,q.z-MIZUCHI_POOL.z)>=6.18,JSON.stringify({p,target,q}));
 }
 const p=camera.encounterRetreat(MIZUCHI_LOOK,MIZUCHI_POOL,6.25,move),h={...p,y:stage.height(p.x,p.z)};
 const f={x:MIZUCHI_POOL.x-.2,z:MIZUCHI_POOL.z+1.85,y:2.354};
 const shape=createEncounterActor('mizuchi',null,true),{min,max}=shape.framingBounds.clone().expandByScalar(.18);
 const framing=[min.x,max.x].flatMap(x=>[min.y,max.y].flatMap(y=>[min.z,max.z].map(z=>[x+MIZUCHI_POOL.x-.39,y+f.y-.08,z+MIZUCHI_POOL.z])));
 const {lakesideSceneryPose}=await import('../../game/lakeside-view.mjs');
 for(const aspect of [.462,2.16])for(const mode of ['attack','enemy']){
  const shot=camera.fieldCombatShot({base:lakesideSceneryPose(h,stage.height,aspect,62),hero:h,foe:f,aspect,mode,progress:1,height:stage.height,blocked:(x,z)=>stage.obstacles.blocks(x,z,x,z,.06),leap:mode==='attack',foeFraming:framing});
  if(aspect<.8)assert.ok(Math.hypot(...shot.eye.map((v,i)=>v-shot.focus[i]))<12,'avoid distant overhead shot');
  else {const feet=projected([h.x,h.y,h.z],shot,aspect);assert.ok(Math.abs(feet.x)<.95&&Math.abs(feet.y)<.95,mode+' hero foot '+JSON.stringify(feet.toArray()));}
  assert.ok(framing.every(pt=>{const v=projected(pt,shot,aspect);return Math.abs(v.x)<.96&&Math.abs(v.y)<.96}));
  for(let i=1;i<16;i++){const t=i/17,x=shot.eye[0]+(h.x-shot.eye[0])*t,z=shot.eye[2]+(h.z-shot.eye[2])*t,y=shot.eye[1]+(h.y+.10-shot.eye[1])*t;assert.ok(stage.height(x,z)<=y+.015,'foreground terrain covers hero');}
 }
 shape.dispose();
});
