import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readStick,movementIntent} from '../../game/stick-input.mjs';

test('thumbstick center is dead, a shallow push walks and a deep push runs',()=>{
 const keys=new Set();
 assert.equal(movementIntent(readStick(3,0,40),keys),null);
 assert.deepEqual(movementIntent(readStick(18,0,40),keys),{x:1,z:0,fast:false,speed:1.15});
 assert.deepEqual(movementIntent(readStick(40,0,40),keys),{x:1,z:0,fast:true,speed:2.8});
 assert.equal(readStick(40,0,40).strength,readStick(40*Math.SQRT1_2,40*Math.SQRT1_2,40).strength);
});
test('a held stick does not flutter between walk and run at the boundary',()=>{
 assert.equal(readStick(30,0,40,false).fast,false);
 assert.equal(readStick(34,0,40,false).fast,true);
 assert.equal(readStick(29,0,40,true).fast,true);
 assert.equal(readStick(23,0,40,true).fast,false);
 assert.equal(readStick(0,0,40,true).fast,false);
});
test('keyboard keeps walk and Shift-to-run and does not mix with touch direction',()=>{
 const neutral=readStick(0,0,40),touch=readStick(36,0,40);
 assert.equal(movementIntent(neutral,new Set(['shift'])),null);
 assert.deepEqual(movementIntent(touch,new Set(['arrowup'])),{x:0,z:-1,fast:false,speed:1.15});
 const run=movementIntent(neutral,new Set(['arrowup','arrowright','shift']));
 assert.equal(run.speed,2.8);
 assert.ok(Math.abs(Math.hypot(run.x,run.z)-1)<1e-12);
});
