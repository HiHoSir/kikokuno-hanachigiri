import {test} from 'node:test';
import assert from 'node:assert/strict';
const location='../prototypes/current/dist/corner/outline.mjs';
test('scene ink is inside visible object silhouettes, not terrain or flat faces',async()=>{
 const {inkScenery}=await import(location);
 const tags=new Uint8Array([0,0,0,0,0,0,1,1,1,0,0,1,1,1,0,0,1,1,1,0,0,0,0,0,0]);
 const pixels=new Uint8Array(100).fill(180);
 inkScenery(pixels,tags,5,5,1);
 assert.equal(pixels[0],180);
 assert.ok(pixels[(1*5+2)*4]<160);
 assert.equal(pixels[(2*5+2)*4],180);
 assert.equal(pixels[(1*5+2)*4+3],180);
});
test('actor outline cannot reach into the neighboring animation cell',async()=>{
 const {actorContour}=await import(location);
 const p=new Uint8Array(4*3*4); p[(1*4+2)*4+3]=255;
 const at=(x,y)=>x>=0&&y>=0&&x<2&&y<3?p[(y*4+x)*4+3]:0;
 assert.equal(actorContour(at,1,1,1),0);
 p[(1*4+1)*4+3]=255;
 assert.ok(actorContour(at,2,1,1)>0);
 assert.equal(actorContour(at,3,1,1),0);
});
test('ink tags the same world mesh without altering geometry or shade inputs',async()=>{
 const {build}=await import('../prototypes/current/dist/world-study/art.mjs');
 const noInk=build(true,null,2,false),ink=build(true,null,2,true);
 assert.equal(Buffer.compare(Buffer.from(noInk.buffer),Buffer.from(ink.buffer)),0);
 assert.equal(noInk.outlineRanges,undefined);
 assert.ok(ink.outlineRanges.some(r=>r[2]===1));
 assert.ok(ink.outlineRanges.some(r=>r[2]===2));
 assert.ok(ink.outlineRanges.every(([a,b])=>a%18===0&&b%18===0&&b<=ink.length));
});
