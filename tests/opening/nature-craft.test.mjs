import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {forestSeeds,addUnderstory,roadFace} from '../../game/nature-craft.mjs';
import {inkTreeLibrary} from '../../game/ink-world.mjs';
test('forest pockets are seeded, avoid existing trunks and never plant on excluded ground',()=>{
 const sample=(x,z)=>x>-4&&z>2?3.87:null, existing=[{x:2,z:3}];
 const pockets=[[2,4,4,4,75,2]];
 const a=forestSeeds(pockets,sample,existing,false),b=forestSeeds(pockets,sample,existing,false);
 assert.deepEqual(a,b);assert.ok(a.length>10&&a.length<75);
 for(const p of a){
  assert.ok(p.x>-4&&p.z>2&&p.y<3.87);
  assert.ok(Math.hypot(p.x-2,p.z-3)>1.1);
 }
 assert.ok(forestSeeds(pockets,sample,existing,true).length<=a.length);
});
test('ferns and waterside leaves are actual grounded geometry, with no physics added',()=>{
 const scene=new T.Scene();scene.userData.natureCraft=true;
 const result=addUnderstory(scene,[[2,4,4,4,28,'fern'],[7,2,2,2,10,'reed']],(x,z)=>z>3?2.5:null,false);
 assert.ok(result>0);
 const mesh=scene.getObjectByName('understory-plants');
 const p=mesh.geometry.getAttribute('position');
 assert.ok(p.count>100);
 for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>2.42&&p.getY(i)<3.18);
});
test('road colors interpolate across triangle edges without moving any ground points',()=>{
 const red=new T.Color(0xa87136),green=new T.Color(0x638052);
 const mesh={p:[],c:[]}, points=[[0,2,2],[3,2,2],[1,3,0]];
 roadFace(mesh,points,green,red,p=>p[0]/3);
 assert.deepEqual(mesh.p,points.flat());assert.deepEqual(mesh.c.slice(0,3),green.toArray());assert.deepEqual(mesh.c.slice(3,6),red.toArray());
});
test('fuller crowns keep the previous tree envelope and do not touch the trunk meshes',()=>{
 const old=inkTreeLibrary(false),newTrees=inkTreeLibrary(false,true);
 for(const name of ['cedar','pine','maple','amber']){
  assert.deepEqual(newTrees[name].parts.trunk,old[name].parts.trunk);
  const oldLeaf=old[name].parts.leaves.p,newLeaf=newTrees[name].parts.leaves.p;
  assert.ok(newLeaf.length>oldLeaf.length);
  for(let n=0;n<3;n++){
   const bounds=oldLeaf.filter((_,i)=>i%3===n),p=newLeaf.filter((_,i)=>i%3===n);
   assert.ok(Math.min(...p)>=Math.min(...bounds)-1e-6);
   assert.ok(Math.max(...p)<=Math.max(...bounds)+1e-6);
  }
 }
});
