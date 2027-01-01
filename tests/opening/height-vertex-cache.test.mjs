import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as floor from '../../game/overland.mjs';
import {windTerrain,windGroundFloor} from '../../game/wind-field-model.mjs';
test('height cache uses exact vertex coordinates and retains a bounded working set',()=>{
 let reads=0;
 const sample=floor.createTerrainVertexCache((x,z)=>{reads++;return x-z;},2);
 assert.equal(sample(.66,1.32),-.66);
 assert.equal(sample(.66,1.32),-.66);assert.equal(reads,1);
 assert.equal(sample(.66+Number.EPSILON,1.32),.66+Number.EPSILON-1.32);
 assert.equal(reads,2,'distinct exact coordinates are not rounded together');
 sample(3,4);assert.equal(reads,3);
 sample(.66,1.32);assert.equal(reads,4,'old vertex is evicted; no unbounded cache');
});
function originalOverland(x,z,d,restored){
 const [ox,oz]=floor.overlandOrigin,a=ox+Math.floor((x-ox)/d)*d,b=oz+Math.floor((z-oz)/d)*d;
 const u=(x-a)/d,v=(z-b)/d,A=floor.geography(a,b,false,restored).y,C=floor.geography(a+d,b+d,false,restored).y;
 return u>=v?A*(1-u)+floor.geography(a+d,b,false,restored).y*(u-v)+C*v:A*(1-v)+floor.geography(a,b+d,false,restored).y*(v-u)+C*u;
}
test('overland cached floor is bit-for-bit identical at both resolutions, before and after story restoration',()=>{
 for(const d of [.66,.89])for(const restored of [false,true,false])for(let i=0;i<90;i++){
  const x=-42+(i*19.23)%112,z=-61+(i*9.47)%86;
  assert.equal(floor.overlandFloor(x,z,d,restored),originalOverland(x,z,d,restored));
 }
 // The original fissure has two real heights at the exact same X/Z.
 const p={x:52.8,z:-9};assert.notEqual(floor.overlandFloor(p.x,p.z,.66,true),floor.overlandFloor(p.x,p.z,.66,false));
});
test('wind floor cached vertices are exactly the existing wind terrain grid',()=>{
 for(let i=0;i<100;i++){
  const p={x:150+(i*9.23)%150,z:25+(i*18.47)%156};
  const x=Math.floor(p.x),z=Math.floor(p.z),u=p.x-x,v=p.z-z,[a,b,c,d]=[[x,z],[x+1,z],[x,z+1],[x+1,z+1]].map(q=>windTerrain(...q).y);
  const y=u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  assert.equal(windGroundFloor(p),y);
 }
 const source=readFileSync(new URL('../../game/wind-field-model.mjs',import.meta.url),'utf8');
 assert.match(source,/const windVertexHeight=createTerrainVertexCache/);
});
