import test from 'node:test';
import assert from 'node:assert/strict';
import {npcFacingYaw} from '../../game/npc-conversation.mjs';
import * as W from '../../game/wind-road-stops.mjs';
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const residents=W.WIND_STOPS.flatMap(s=>s.people);
test('roadside conversation turns only the addressed resident in world coordinates',()=>{
 for(const n of residents)for(const [ox,oz] of [[0,0],[-86,-174]]){
  const hero={x:n.x+ox-1.2,z:n.z+oz+.5};
  const initial=n.yaw,desired=Math.atan2(-1.2,.5);
  let yaw=initial;
  for(let i=0;i<60;i++)yaw=npcFacingYaw(yaw,n.yaw,{x:n.x+ox,z:n.z+oz},hero,true,1/60);
  assert.ok(angle(yaw,desired)<.01,n.id);
  const other=npcFacingYaw(initial,n.yaw,{x:n.x+ox,z:n.z+oz},hero,false,1);
  assert.ok(angle(other,initial)<1e-8,n.id);
  for(let i=0;i<60;i++)yaw=npcFacingYaw(yaw,n.yaw,{x:n.x+ox,z:n.z+oz},hero,false,1/60);
  assert.ok(angle(yaw,initial)<.01,n.id);
 }
});
test('turn takes shortest arc and supports reduced motion without frame time',()=>{
 const n={id:'person',x:0,z:0,yaw:3.1},hero={x:Math.sin(-3.1),z:Math.cos(-3.1)};
 const yaw=npcFacingYaw(3.1,n.yaw,n,hero,true,1/60);
 assert.ok(yaw>3.1&&yaw<3.18);
 assert.ok(angle(npcFacingYaw(3.1,n.yaw,n,hero,true,0,true),-3.1)<1e-8);
});
