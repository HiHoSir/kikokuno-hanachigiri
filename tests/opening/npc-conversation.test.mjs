import test from 'node:test';
import assert from 'node:assert/strict';
import {registerNpcFacing,updateNpcFacing} from '../../game/npc-conversation.mjs';
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const actor=(x,z,y)=>({position:{x,z},rotation:{y}});
test('one common registry targets a single id, returns to authored and moving patrol heading',()=>{
 const scene={userData:{}},host=actor(0,0,3.1),patrol=actor(1,1,.7);
 let walkingYaw=.7;
 registerNpcFacing(scene,'host',host,3.1);
 registerNpcFacing(scene,'walker',patrol,()=>walkingYaw);
 const hero={x:Math.sin(-3.1),z:Math.cos(-3.1)};
 for(let i=0;i<60;i++)updateNpcFacing(scene,hero,'host',1/60);
 assert.ok(angle(host.rotation.y,-3.1)<.01);
 assert.equal(patrol.rotation.y,.7);
 walkingYaw=-.4;
 for(let i=0;i<60;i++)updateNpcFacing(scene,hero,null,1/60);
 assert.ok(angle(host.rotation.y,3.1)<.01);
 assert.ok(angle(patrol.rotation.y,-.4)<.01);
});
test('world offsets, disabled scripted scenes and reduced motion are supported by the same registry',()=>{
 const scene={userData:{}},n=actor(5,3,1),scripted=actor(0,0,2);
 registerNpcFacing(scene,'field',n,1,{position:()=>({x:105,z:203})});
 registerNpcFacing(scene,'script',scripted,0,{enabled:()=>false});
 updateNpcFacing(scene,{x:103,z:204},'field',0,true);
 assert.ok(angle(n.rotation.y,Math.atan2(-2,1))<1e-6);
 assert.equal(scripted.rotation.y,2);
});
