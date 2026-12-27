import {Group} from '../../game/assets/three.mjs';
import {buildTeaProps} from '../../game/valley-tea-props.mjs';
import {TEA_SEAT} from '../../game/valley-tea.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeTeaMotion,sampleTeaMotion,TEA_TIMING} from '../../game/hizuki-tea-motion.mjs';
const bytes=name=>Uint8Array.from(readFileSync(new URL('../../game/assets/hizuki-c2-'+name+'.bin',import.meta.url))).buffer;
test('veranda animation uses the original mesh, lowers the body, takes the cup once, and stands again',()=>{
 const n=new DataView(bytes('mesh')).getUint32(4,true), m=decodeTeaMotion(bytes('tea'),n);
 const frame=()=>new Float32Array(n*3),cup=new Float32Array(5);
 const stand=frame(), seated=frame(), end=frame();
 sampleTeaMotion(m,0,stand,cup);assert.equal(cup[3],0);
 sampleTeaMotion(m,1.5,seated,cup);assert.equal(cup[3],0);
 const top=a=>a.reduce((hi,v,i)=>i%3===1?Math.max(hi,v):hi,-Infinity);
 assert.ok(top(stand)-top(seated)>.3);
 sampleTeaMotion(m,2.3,seated,cup);assert.ok(cup[3]>.8);
 const lift=cup[1];
 sampleTeaMotion(m,3.14,seated,cup);assert.ok(cup[1]>lift+.15);
 sampleTeaMotion(m,4.65,seated,cup);assert.equal(cup[3],0);
 sampleTeaMotion(m,TEA_TIMING.duration,end,cup);assert.deepEqual(end,stand);
 assert.equal(cup[3],0);
});

test('the cup stays on the tray until contact and rolls against the lower lip, not the eyes',()=>{
 const n=new DataView(bytes('mesh')).getUint32(4,true),m=decodeTeaMotion(bytes('tea'),n);
 const xyz=new Float32Array(3*n),cup=new Float32Array(5);
 const scene=new Group(),update=buildTeaProps(scene,0,0);
 const prop=scene.getObjectByName('hizuki-yunomi'),point=prop.position.clone();
 let previous;
 for(let i=0;i<241;i++){
  const t=i/240*TEA_TIMING.duration;
  sampleTeaMotion(m,t,xyz,cup);
  const [x,y,z,held,tilt]=cup;
  // Verify the visible object too, including the transition from the tray.
  const target=[x+TEA_SEAT.x,y+.003,z+TEA_SEAT.z,held,tilt];
  update(t,target);
  assert.equal(scene.getObjectByName('hizuki-yunomi'),prop);
  prop.getWorldPosition(point);
  assert.ok(Math.hypot(point.x-target[0],point.y-target[1],point.z-target[2])<.001);
  assert.equal(prop.rotation.x,tilt);
  // Original decimated C2 landmarks, measured in the tilted cup's local space.
  function local(id){
   const i=id*3,dx=xyz[i]-x,dy=xyz[i+1]-y,dz=xyz[i+2]-z;
   const c=Math.cos(tilt),s=Math.sin(tilt);
   return {radius:Math.hypot(dx,dz*c-dy*s),height:dy*c+dz*s};
  }
  if(t>=1.94 && t<=4.22){
   const side=local(3443);
   assert.ok(Math.abs(side.radius-.056)<.002 && Math.abs(side.height-.085)<.001,'left hand grips the side');
  }
  if(t>=2.55 && t<=3.74){
   const palm=local(644);
   assert.ok(palm.radius<.036 && Math.abs(palm.height)<.001,'right palm supports the foot');
   assert.ok(local(268).height>.117,'nose stays above the rim');
  }
  if(!held)assert.ok(Math.hypot(x-.395,y-.039,z+.06)<.001,'cup rests on tray');
  if(previous)assert.ok(Math.hypot(x-previous[0],y-previous[1],z-previous[2])<.041,'no pickup or set-down jump');
  previous=Array.from(cup);
  if(t>=3.08 && t<=3.45){
   const lip=2272*3,c=Math.cos(tilt),s=Math.sin(tilt);
   assert.ok(tilt<-.16 && tilt>-.48);
   assert.ok(Math.hypot(x-xyz[lip],y+.102*c+.057*s-xyz[lip+1],z+.102*s-.057*c-xyz[lip+2])<.011,'rim touches lips');
  }
 }
});

test('tea conversation holds a seated frame after the cup has been set down and resumes standing only after the dialogue',async()=>{
 const {teaDialogueFrame}=await import('../../game/hizuki-tea-motion.mjs');
 const n=new DataView(bytes('mesh')).getUint32(4,true),m=decodeTeaMotion(bytes('tea'),n);
 const pos=new Float32Array(n*3),cup=new Float32Array(5);
 const first=teaDialogueFrame(4.5,.1,'approach');
 assert.equal(first.state,'conversing');
 sampleTeaMotion(m,first.time,pos,cup);
 assert.equal(cup[3],0,'cup is on the tray');
 const top=pos.reduce((hi,v,i)=>i%3===1?Math.max(hi,v):hi,-Infinity);
 assert.ok(top<1.15,'body is still seated');
 assert.deepEqual(teaDialogueFrame(first.time,100,'conversing'),first);
 const standing=teaDialogueFrame(first.time,2,'rise');
 assert.equal(standing.time,TEA_TIMING.duration);
 assert.equal(standing.state,'done');
 sampleTeaMotion(m,standing.time,pos,cup);
 assert.ok(pos.reduce((hi,v,i)=>i%3===1?Math.max(hi,v):hi,-Infinity)>1.5);
});
