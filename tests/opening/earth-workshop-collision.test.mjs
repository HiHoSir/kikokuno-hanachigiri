import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {earthWalkable,WORKSHOPS} from '../../game/earth-journey.mjs';

test('both pottery work sheds have continuously solid rear walls and shelves but a clear open front',()=>{
 for(const soft of [true,false]){
  const stage=buildEarthScene(new T.Scene(),'earth',soft);
  for(const p of WORKSHOPS){
   const b=p.z-p.d/2;
   for(let dx=-p.w/2+.15;dx<=p.w/2-.14;dx+=.15){
    for(const z of [b+.04,b+.64]){
     const x=p.x+dx;
     if(earthWalkable('earth',x,z))assert(stage.obstacles.blocks(x,z,x,z),`solid workshop x=${x} z=${z}`);
    }
   }
   const z=p.z+p.d/2-.3;
   assert(earthWalkable('earth',p.x,z)&&!stage.obstacles.blocks(p.x,z,p.x,z),'open front stays open');
  }
 }
});
