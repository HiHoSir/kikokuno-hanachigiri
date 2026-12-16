import {test} from 'node:test';
import assert from 'node:assert/strict';
import {base,canWalk,step,interact,terrain,sluiceDeckTop} from '../../game/world.mjs';
import {surfaceHeight} from '../../game/foundation.mjs';
import {SLUICE} from '../../game/sluice.mjs';

test('both the bank and the portion of the planks over water support the player at board height',()=>{
 const {x,z}=SLUICE;
 for(const px of [9.35,9.57,x,x+.27]){
  assert.equal(canWalk(px,z),true);
  assert.equal(surfaceHeight(px,z),sluiceDeckTop);
 }
 assert.equal(terrain(x,z).type,'stream');
 assert.ok(sluiceDeckTop>base(x,z));
 assert.equal(interact({x:x+.20,z}).id,'sluice');
 assert.equal(canWalk(x,z+.78),false,'water beyond the deck stays blocked');
});
test('can run up to the frame, never through it, and return on foot',()=>{
 for(const mode of ['ink','toon']){
  const p={x:8.40,z:SLUICE.z};
  step(p,1,0,5,mode);
  assert.ok(p.x>10.05&&p.x<10.35,JSON.stringify(p));
  assert.equal(surfaceHeight(p.x,p.z),sluiceDeckTop);
  for(const side of [-1,1]){
   const candidate={...p};
   step(candidate,0,side,2,mode);
   assert.ok(Math.abs(candidate.z-SLUICE.z)<=.69);
  }
  step(p,-1,0,1.85,mode);
  assert.ok(p.x<8.75);
 }
});
