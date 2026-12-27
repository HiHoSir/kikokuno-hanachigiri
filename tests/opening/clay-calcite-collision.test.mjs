import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {earthWalkable} from '../../game/earth-journey.mjs';

// Tall mineral growths and stone shelves occupy real space. Evaluate the
// actual visible mesh and the same live collision index used during walking.
test('exposed calcite formations and shelves cannot be walked through in either quality mode',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildEarthScene(scene,'clay',soft);
  const vertices=scene.getObjectByName('cave-calcite-formations').geometry.attributes.position;
  let checked=0,unblocked=0;
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
   if(y-stage.height(x,z)<.27||!earthWalkable('clay',x,z,.18))continue;
   checked++;
   if(!stage.obstacles.blocks(x,z,x,z,.16))unblocked++;
  }
  assert(checked>1000,'test must sample the real exposed solid geometry');
  assert.equal(unblocked,0,`visible calcite on walkable floor has no collision (soft=${soft})`);
 }
});

test('legacy saved positions inside newly solid formations move only to nearby clear ground',async()=>{
 const {earthResumePosition}=await import('../../game/earth-journey.mjs');
 for(const soft of [true,false]){
  const stage=buildEarthScene(new T.Scene(),'clay',soft);
  const old={x:15.22,z:5.13};
  assert(earthWalkable('clay',old.x,old.z)&&stage.obstacles.blocks(old.x,old.z,old.x,old.z));
  const recovered=earthResumePosition('clay',old,stage.obstacles);
  assert(earthWalkable('clay',recovered.x,recovered.z)&&!stage.obstacles.blocks(recovered.x,recovered.z,recovered.x,recovered.z));
  assert(Math.hypot(recovered.x-old.x,recovered.z-old.z)<1.5,'recover locally, not at cave entrance');
  const normal={x:0,z:22.95};
  assert.deepEqual(earthResumePosition('clay',normal,stage.obstacles),normal);
 }
});
