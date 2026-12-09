import {test} from 'node:test';
import assert from 'node:assert/strict';
import {terrain,walkable,pathInfo,canTraverse} from '../prototypes/current/dist/world-study/model.mjs';
import {decorationBlocks} from '../prototypes/current/dist/world-study/biota.mjs';
import {buildingBlocks} from '../prototypes/current/dist/world-study/settlements.mjs';
const load=()=>import('../prototypes/current/dist/world-study/land-reading.mjs');

test('height is not a blocker footprint; a tree on a moderate slope is',async()=>{
 const {createLandRead}=await load();
 const read=createLandRead(terrain,pathInfo,(x,z)=>decorationBlocks(x,z)||buildingBlocks(x,z));
 const ridge=read(33.65,14.40),fir=read(35.08,14.372),shelf=read(34.40,14.65);
 assert.ok(ridge.rock>.7&&ridge.foot===0);
 assert.ok(fir.foot>.4&&fir.rock<.2);
 assert.ok(shelf.high>.5&&shelf.rock<.30&&shelf.foot===0);
 assert.equal(walkable(35.08,14.372),false);
 assert.equal(walkable(34.40,14.65),true);
 assert.equal(read(31,20),null);
});
test('material study creates no new ground, cliff or obstacle triangles',async()=>{
 const {build}=await import('../prototypes/current/dist/world-study/art.mjs');
 const a=build(true,null,2,true,false),b=build(true,null,2,true,false,true);
 assert.equal(a.length,b.length);
 let altered=0;
 for(let i=0;i<a.length;i+=6){
  for(let k=0;k<3;k++)if(a[i+k]!==b[i+k])assert.fail('position changed');
  if(a[i+3]!==b[i+3])altered++;
 }
 assert.ok(altered>0&&altered<2000);
 assert.ok(canTraverse(38.10,14.6,38.10,13.55));
});
