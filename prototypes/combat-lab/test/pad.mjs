import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {snap8,toWorld,initial,move,projected} from '../dist/field.mjs';
assert.deepEqual(snap8(.08,.03),[0,0]);
const v=Array.from({length:8},(_,k)=>snap8(Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)));
assert.equal(new Set(v.map(JSON.stringify)).size,8);
const n=JSON.parse(readFileSync(new URL('../dist/assets/nav.json',import.meta.url)));
for(const [k,map] of Object.entries(n)){
 for(const [x,y] of v){
  const p=initial(map),before=projected(map,p);
  for(let i=0;i<150;i++)move(map,p,x,y,1/60);
  assert(p.dist>.15,k+': direction must be usable at spawn');
  const a=Math.round((p.x-map.minx)/map.step),b=Math.round((p.z-map.minz)/map.step);
  assert(map.nodes[a+b*map.size][2],k+': stepped into blocked tile');
  const end=projected(map,p);
  assert((end[0]-before[0])*x+(end[1]-before[1])*y>8,k+': screen direction reversed');
  const previous=p.dist;move(map,p,0,0,.03);
  assert.equal(p.dist,previous);assert(!p.moving);
 }
}
console.log('Validated every stick direction over three terrain samples, collision, and stop on release');
