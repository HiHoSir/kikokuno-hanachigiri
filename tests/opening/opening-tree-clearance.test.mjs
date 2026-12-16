import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {build} from '../../game/scene.mjs';
import {sampleOpening, openingDuration, mirrorFace} from '../../game/opening.mjs';
import {surfaceHeight,terrainGrid} from '../../game/foundation.mjs';
import {decodeElder} from '../../game/valley-cast.mjs';
import {valleyAssetFor} from './valley-audit-assets.mjs';

test('woodland does not cover the opening lens or the hero on wide and tall screens',()=>{
 const load=T.TextureLoader.prototype.load;
 T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const elders=Object.fromEntries(['farmer','host'].map(role=>[role,decodeElder(valleyAssetFor(role))]));
  const bad=[];
  for(const soft of [true,false]){
   const world=new T.Scene();build(world,soft,true,elders,true,true);world.updateMatrixWorld(true);
   const forest=world.children.filter(t=>t.name==='ink-woodland');
   assert.equal(forest.length,2);
   for(const aspect of [.52,.71,1.7,2.18]){
    const cam=new T.PerspectiveCamera(aspect<1?Math.min(66,53+(1-aspect)*17):52,aspect,.09,160),ray=new T.Raycaster();
    for(let t=.8;t<=openingDuration+.08;t+=.16){
     const s=sampleOpening(t,aspect);if(s.fade>.48)continue;
     const p=new T.Vector3(...s.eye),target=new T.Vector3(...s.focus);
     const height=s.arrival?surfaceHeight(s.arrival.x,s.arrival.z,terrainGrid(soft)):0;
     const dst=s.showHero&&t>15?new T.Vector3(s.arrival.x,height+1.3,s.arrival.z):s.id==='mirror'?new T.Vector3(...mirrorFace):target;
     ray.set(p,dst.clone().sub(p).normalize());ray.near=.09;ray.far=dst.distanceTo(p);
     let h=ray.intersectObjects(forest,true)[0];
     if(!h){
      cam.position.copy(p);cam.lookAt(target);cam.updateMatrixWorld();
      for(const [x,y] of [[0,0],[-.35,0],[.35,0],[0,.30],[0,-.30],[-.60,.40],[.60,.40],[-.60,-.40],[.60,-.40]]){
       ray.setFromCamera(new T.Vector2(x,y),cam);ray.far=1.50;
       h=ray.intersectObjects(forest,true)[0];if(h)break;
      }
     }
     if(h){bad.push({soft,aspect,t:t.toFixed(2),at:h.point.toArray().map(v=>v.toFixed(2)),object:h.object.name,instance:h.instanceId,distance:h.distance.toFixed(2),parent:forest.indexOf(h.object.parent)});break;}
    }
   }
  }
  assert.deepEqual(bad,[]);
 }finally{T.TextureLoader.prototype.load=load;}
});
