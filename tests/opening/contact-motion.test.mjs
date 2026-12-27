import {test} from 'node:test';import assert from 'node:assert/strict';
import {foundations,surfaceHeight,seatedTerrain} from '../../game/foundation.mjs';
import {selectMotion,sampleMotion} from '../../game/hizuki-motion.mjs';
import {canWalk,terrain,house} from '../../game/world.mjs';
test('both foundation skirts penetrate the actual slope without globally lifting buildings',()=>{
 for(const f of Object.values(foundations)){
  assert.ok(f.ring.length>16);
  for(const p of f.ring){
   assert.ok(p.low<terrain(p.x,p.z).y-.13);
   assert.ok(p.high===f.top || (f.id==='house' && p.x<6.8 && p.high===f.doma));
   assert.ok(p.high>=seatedTerrain(p.x,p.z).y+.03);
  }
 }
});
test('entry treads connect to yard and do not prevent the existing approach',()=>{
 const f=foundations.house;
 assert.ok(canWalk(8,-7.9));assert.ok(!canWalk(house.x,house.z));
 for(const p of f.treads){
  assert.ok(p.rise>0&&p.rise<=.185);
  assert.equal(surfaceHeight(8,(p.near+p.far)/2),p.y);
 }
 assert.ok(surfaceHeight(8,f.treads[0].near+.25)===terrain(8,f.treads[0].near+.25).y);
});
test('run uses the separate atlas, all eight cells, and phase does not advance when blocked',()=>{
 assert.equal(selectMotion(false,true),'stand');assert.equal(selectMotion(true,false),'walk');assert.equal(selectMotion(true,true),'run');
 assert.equal(sampleMotion('run',4,0,0).file,'c2-run.png');
 assert.equal(sampleMotion('run',4,0,2.8*.76*7.25/8).frame,7);
 const a=sampleMotion('walk',4,.55,0),b=sampleMotion('run',4,a.phase,0);
 assert.equal(a.phase,b.phase);assert.equal(b.row,0);
 for(let d=0;d<8;d++)assert.ok(sampleMotion('run',d,.80,0).frame<8);
});
test('the brook bank leaves dry ground beyond the outer house wall',()=>{
 const f=foundations.house;
 for(let z=f.b.z-f.ez;z<=f.b.z+f.ez;z+=.15){
  assert.ok(!['stream','paddy'].includes(terrain(f.b.x+f.ex+.46,z).type));
 }
});
