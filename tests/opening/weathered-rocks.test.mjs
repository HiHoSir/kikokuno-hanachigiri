import test from 'node:test';
import assert from 'node:assert/strict';
import {inkRockLibrary,placeLibrary,geometryFor,meshData} from '../../game/ink-props.mjs';
import * as T from '../../game/assets/three.mjs';

const specs={bank:{n:8,height:.73,depth:.88,angle:.44},brook:{n:9,height:.48,depth:1.04,angle:1.32},moss:{n:7,height:.94,depth:.79,angle:2.14}};
const bounds=(p)=>new T.Box3().setFromBufferAttribute(new T.Float32BufferAttribute(p,3));
function originalBounds(s){
 const vertices=[];
 for(let tier=0;tier<3;tier++)for(let j=0;j<s.n;j++){
  const a=j/s.n*Math.PI*2+s.angle+(tier===2?.12:0),r=(.94+.15*Math.sin(j*2.431+s.angle)+.092*Math.cos(j*3.72))*[.72,1,.70][tier];
  vertices.push(r*Math.cos(a)+tier*.048,[-.26,s.height*.21,s.height*.83][tier]+(tier>=1?.16*s.height*Math.cos(j*1.32+s.angle):0),s.depth*r*Math.sin(a)-tier*.035);
 }
 vertices.push(.13,s.height*.96,-.069);
 return bounds(vertices);
}
test('natural rock silhouettes preserve original bounds and continuous shared-vertex color',()=>{
 const lib=inkRockLibrary();
 for(const [k,s] of Object.entries(specs)){
  const proto=lib[k],original=originalBounds(s);
  assert.deepEqual(Object.keys(proto.parts),['stone'],'moss should be painted onto the rock, not separate triangle faces');
  for(const data of [proto.parts.stone,proto.pebble.parts.stone]){
   const b=bounds(data.p);assert.ok(b.min.distanceTo(original.min)<1e-5&&b.max.distanceTo(original.max)<1e-5,k);
   assert.equal(data.uv.length,data.p.length/3*2);
   assert.ok(data.p.length/9<=90,k);
   const colors=new Map();
   for(let i=0;i<data.p.length;i+=3){
    const p=data.p.slice(i,i+3).join(','),c=data.c.slice(i,i+3);
    if(colors.has(p))assert.deepEqual(c,colors.get(p),'a shared geometric vertex must not have per-face color');
    colors.set(p,c);
   }
  }
  assert.ok(proto.pebble.parts.stone.p.length<proto.parts.stone.p.length&&proto.pebble.parts.stone.p.length/9<=45);
 }
});
test('small and large rocks remain batched using painted rock materials and keep placement',()=>{
 const sites=[{kind:'moss',x:1,y:2,z:3,sx:1,sy:1,sz:1},{kind:'brook',x:-2,y:1,z:3,sx:.10,sy:.16,sz:.11},{kind:'brook',x:5,y:1,z:3,sx:.15,sy:.12,sz:.13}];
 const g=placeLibrary(inkRockLibrary(),sites,false,'test-stones');
 assert.equal(g.children.length,2);
 assert.ok(g.children.every(o=>o.isInstancedMesh&&o.material.name==='weathered-rock-paint'&&o.geometry.getAttribute('uv')));
 assert.equal(g.children.reduce((n,o)=>n+o.count,0),3);
 const soft=placeLibrary(inkRockLibrary(),sites,true,'test-stones');
 assert.equal(soft.children.length,1);
 assert.ok(soft.children[0].geometry.getAttribute('uv'));
 assert.equal(soft.children[0].material.name,'weathered-rock-paint');
});

test('separate loose pebbles retain their requested footprint and elevation without extra faces',async()=>{
 const {appendWeatheredStone}=await import('../../game/ink-props.mjs');
 const data=meshData();
 appendWeatheredStone(data,{x:2,y:-1,z:3,rx:.11,height:.07,rz:.08,color:new T.Color(0x9b9b87)});
 const b=bounds(data.p);
 assert.ok(b.min.distanceTo(new T.Vector3(1.89,-1,2.92))<1e-5);
 assert.ok(b.max.distanceTo(new T.Vector3(2.11,-.93,3.08))<1e-5);
 assert.ok(data.p.length/9<=18);
 assert.ok(geometryFor(data).getAttribute('uv'));
});
