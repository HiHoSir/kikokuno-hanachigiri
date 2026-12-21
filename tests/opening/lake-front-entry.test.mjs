import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {ROAD,stepLake} from '../../game/lakeside.mjs';
import {VILLAGE_GATE,VILLAGE_OUT,VILLAGE_RETURN,travelAt,walkOverland} from '../../game/overland.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';

test('the new village threshold connects the very start of the road in both directions',()=>{
 const [x,z]=ROAD[0],point={x,z};
 const toLake=travelAt('world',VILLAGE_GATE,true,VILLAGE_OUT.map(v=>-v),true);
 assert.ok(Math.hypot(toLake.position.x-x,toLake.position.z-z)<2.6,'arrival must be near first road point, not the midpoint before the bridge');
 assert.equal(travelAt('lake',point,true,toLake.forward,true),undefined,'walking in does not bounce back');
 const toWorld=travelAt('lake',point,true,toLake.forward.map(v=>-v),true);
 assert.deepEqual(toWorld.position,VILLAGE_RETURN);
 assert.equal(travelAt('lake',toLake.position,true,toWorld.forward,true),undefined,'spawn is clear of the exit threshold');
 assert.equal(travelAt('world',VILLAGE_RETURN,true,VILLAGE_OUT.map(v=>-v),true),undefined);
 for(const soft of [false,true]){
  const scene=new T.Scene();scene.userData.lakeFrontEntry=true;
  const local=buildLakeside(scene,soft,true,false),world=buildOverland(new T.Scene(),soft,true,false);
  const p={...toLake.position}, heading=toLake.forward.map(v=>-v);
  assert.ok(stepLake(p,...heading,1.62,local.obstacles)>1.58);
  assert.equal(travelAt('lake',p,true,heading,true)?.map,'world');
  const q={...toWorld.position}, toward=VILLAGE_OUT.map(v=>-v);
  assert.ok(walkOverland(q,...toward,1.65,world.obstacles)>1.61);
  assert.equal(travelAt('world',q,true,toward,true)?.map,'lake');
 }
});
