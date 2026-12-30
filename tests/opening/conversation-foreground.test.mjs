import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {conversationForegroundTargets} from '../../game/conversation-foreground.mjs';
import {createForegroundClearance,FOREGROUND_OPACITY} from '../../game/foreground-clearance.mjs';
const hero={x:3,z:0},white={x:0,z:0},npc={x:-2,z:0},stranger={x:4,z:0};
const fixture=()=>{
 const row=(p,enabled=true,visible=true)=>({position:()=>p,enabled:()=>enabled,actor:{visible}});
 return {scene:{userData:{npcFacing:new Map([['partner',row(npc)],['other',row(stranger)],['hidden',row(stranger,true,false)],['disabled',row(stranger,false)]])}},party:{root:{visible:true,position:white},isReady:()=>true}};
};
test('only visible ready companions and the active NPC join existing foreground targets while conversing',()=>{
 const {scene,party}=fixture();
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'partner'},party),[white,npc]);
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'other'},party),[white,stranger]);
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'hidden'},party),[white]);
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'disabled'},party),[white]);
 assert.deepEqual(conversationForegroundTargets(scene,null,party),[]);
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'partner'},party,true),[]);
 party.root.visible=false;
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'partner'},party),[npc]);
 party.root.visible=true;party.isReady=()=>false;
 assert.deepEqual(conversationForegroundTargets(scene,{npcId:'partner'},party),[npc]);
});
test('only an existing obstructing foreground mesh fades during a conversation and recovers after it',()=>{
 const {scene,party}=fixture();
 const material=()=>new T.MeshBasicMaterial({color:0xffffff});
 const blocking=new T.Mesh(new T.BoxGeometry(1,2,1),material()),unrelated=new T.Mesh(new T.BoxGeometry(1,2,1),material());
 blocking.position.set(0,1,2);unrelated.position.set(5,1,2);
 const cam=new T.OrthographicCamera(-6,6,3,-3,.1,100);cam.position.set(0,1,10);cam.lookAt(0,1,0);cam.updateMatrixWorld(true);
 const update=createForegroundClearance([blocking,unrelated],{soft:true}); const height=()=>0;
 update(0,cam,[hero],height);assert.equal(blocking.material.opacity,1);
 update(.1,cam,[hero,...conversationForegroundTargets(scene,{npcId:'partner'},party)],height);
 assert.equal(blocking.material.opacity,FOREGROUND_OPACITY);assert.equal(unrelated.material.opacity,1);
 for(let i=2;i<16;i++)update(i*.1,cam,[hero],height);
 assert.equal(blocking.material.opacity,1);assert.equal(blocking.material.transparent,false);assert.equal(blocking.material.depthWrite,true);
});
