import {test} from 'node:test';import assert from 'node:assert/strict';
import {clipNear,sampleCoord,depthOver} from '../../game/raster-math.mjs';
test('near clipping preserves two visible triangles and intersected coordinates',()=>{
 const p=clipNear([[0,0,-.3,0,0],[1,0,1,1,0],[0,1,1,0,1]],.1);
 assert.equal(p.length,4);
 assert.ok(p.every(v=>v[2]>=.1));
 const edge=p.filter(v=>v[2]===.1);
 assert.equal(edge.length,2); assert.ok(edge.some(v=>Math.abs(v[3]-.4/1.3)<1e-12));
});
test('mirrored repeating coordinates do not expose a seam or address outside the texture',()=>{
 assert.equal(sampleCoord(1,32),31);assert.equal(sampleCoord(1-1/1024,32),31);
 for(let i=-140;i<160;i++)assert.ok(sampleCoord(i*.021,32)>=0&&sampleCoord(i*.021,32)<32);
});
test('near opaque surfaces win while transparent texels never write depth',()=>{
 assert.equal(depthOver(.3,.6,255),false);
 assert.equal(depthOver(.8,.6,0),false);
 assert.equal(depthOver(.8,.6,178),true);
});
