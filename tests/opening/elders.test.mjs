import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from '../../game/assets/three.mjs';
import * as elders from '../../game/elders.mjs';
test('the two posed 3D elders are human scale, seated at ground, with distinct hair and props',()=>{
 const a=elders.makeElder('farmer'), b=elders.makeElder('host');
 for(const e of [a,b]){
  const bb=new Box3().setFromObject(e.root), size=bb.getSize(new Vector3());
  assert.ok(bb.min.y<.04&&bb.min.y>-.07);
  assert.ok(size.y>1.55&&size.y<1.96&&size.z>.34&&size.z<.93);
  assert.ok(e.head.getObjectByName('顔'));
  const m=[];e.root.traverse(p=>{if(p.isMesh)m.push(p);});
  assert.ok(m.length>=18&&m.every(p=>p.material.map===null));
 }
 assert.ok(a.root.getObjectByName('菅笠')&&b.root.getObjectByName('銀髪の髷'));
 assert.ok(a.root.getObjectByName('鍬')&&b.root.getObjectByName('湯呑み'));
});
test('the gaze only responds close by and stays within a comfortable angle',()=>{
 assert.equal(elders.elderGaze(0,0,0,{x:30,z:-30}),0);
 assert.ok(elders.elderGaze(0,0,0,{x:2,z:1})>.26);
 assert.ok(elders.elderGaze(0,0,0,{x:2,z:-1})<=.62);
 assert.equal(elders.elderGaze(0,0,0,{x:0,z:0}),0);
});
