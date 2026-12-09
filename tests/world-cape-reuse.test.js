import assert from 'node:assert/strict';
import {test} from 'node:test';
import {shareVertices,shareReeds,REED_TEMPLATE} from '../prototypes/current/dist/world-study/cape-reuse.mjs';

test('indexing reuses only identical vertices and keeps material and triangle order',()=>{
 const a=[1,2,3,.8,.7,.6,0],b=[2,2,3,.7,.6,.5,0],c=[2,2,4,.5,.6,.7,0],wet=[...a.slice(0,6),1];
 const src=new Float32Array([...a,...b,...c,...wet,...b,...c,...a,...b,...c]);
 const {vertices,indices}=shareVertices(src);
 assert.deepEqual([...indices],[0,1,2,3,1,2,0,1,2]);
 const rebuilt=Float32Array.from([...indices].flatMap(i=>[...vertices.subarray(i*7,(i+1)*7)]));
 assert.deepEqual(rebuilt,src);
});
test('reed batches share one shape and retain individual placement and face colors',()=>{
 const rows=[[.3,.2,.1],[.8,.7,.6],[.2,.4,.6],[.1,.5,.8],[.7,.4,.2],[.9,.8,.7]];
 const [x,y,z,h]=[7,.1,3,.11];
 const src=new Float32Array(rows.flatMap((c,i)=>[x+REED_TEMPLATE[i*3],y+REED_TEMPLATE[i*3+1]*h,z+REED_TEMPLATE[i*3+2],...c,0]));
 const {geometry,instances}=shareReeds(src,[[0,x,y,z,h]]);
 assert.equal(geometry.length,0);assert.equal(instances.length,10);
 for(let i=0;i<4;i++)assert.ok(Math.abs(instances[i]-[x,y,z,h][i])<1e-6);
 for(let i=0;i<6;i++){
  const q=instances[4+i],rgb=[q>>16&255,q>>8&255,q&255];
  assert.ok(rgb.every((v,j)=>Math.abs(v/255-rows[i][j])<=.5/255+1e-7));
 }
});
