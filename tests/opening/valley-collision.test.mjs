import {test} from 'node:test';import assert from 'node:assert/strict';
import {step,interact} from '../../game/world.mjs';
import {inkCast,toonCast,castRadius} from '../../game/valley-placements.mjs';
for(const [mode,people] of [['ink',inkCast],['toon',toonCast]])for(const [x,z,,role] of people){
 test(mode+' '+role+' stops a long direct run and can walk away',()=>{
  const p={x,z:z+1.16},r=castRadius(role);
  step(p,0,-1,2.7,mode);
  assert.ok(p.z-z>=r-1e-7&&p.z-z<r+.06,p.z-z);
  step(p,0,1,.18,mode);
  assert.ok(p.z-z>=r+.16);
 });
}
test('diagonal movement can slide around the footprint without cutting through it',()=>{
 const [x,z,,role]=inkCast[1],p={x:x-.41,z:z+.75},r=castRadius(role);
 for(let k=0;k<7;k++){step(p,.6,-.8,.21);assert.ok(Math.hypot(p.x-x,p.z-z)>=r-1e-7);}
 assert.ok(p.x>x-.26);
});
test('leaving a collision after switching comparison modes is allowed',()=>{
 const [x,z]=toonCast[0],p={x,z};step(p,-1,0,.48,'toon');assert.ok(x-p.x>.46);
});
test('can approach the main door to talk',()=>{
 const p={x:7.1,z:-5.55},dx=.417,dz=-.909;
 step(p,dx,dz,1.4);assert.equal(interact(p)?.id,'house');
});
