import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {earthBounds,earthWalkable,earthTerrain,EARTH_HOUSES,crackDist} from '../../game/earth-journey.mjs';
import {clayTerrain,CLAY_TORCHES,CLAY_SPRING} from '../../game/clay-layout.mjs';
import {cavePaint} from '../../game/clay-scenery.mjs';

// Exact expected counts and sampled traversable cells taken before surface-only
// changes. Collision counts/cells updated for the measured workshop wall
// and calcite footprint repairs (frontageFix1), and the restored pottery north
// through-route (earthRear1): 19 rear gate/rail colliders and formerly blocked
// far shore walkable after restoration. Local perimeter clearance removes one
// intersecting procedural collider in each renderer (localFence1). The unchanged centre height, vertex count, prop placement, restoration state and collision
// must continue to agree in both rendering modes.
const baseline={
 'earth:true:false':[45360,1581,156,.3992909285295273],
 'earth:true:true':[45360,2216,156,.3992909285295273],
 'earth:false:false':[107586,1576,162,.3994657788933277],
 'earth:false:true':[107586,2210,162,.3994657788933277],
 'earthland:true:false':[27972,968,36,.3292379565379119],
 'earthland:false:false':[67620,960,41,.33079696859640995],
 'clay:true:false':[58056,1421,77,.4955242310882615],
 'clay:false:false':[152418,1417,81,.45170063376124336],
};
test('natural regional layers preserve the real terrain and walking routes before/after restoration',()=>{
 for(const zone of ['earth','earthland','clay'])for(const soft of [true,false]){
  const scene=new T.Scene();
  Object.assign(scene.userData,{sawaneRegional:true,natureCraft:true});
  const stage=buildEarthScene(scene,zone,soft);
  for(const resolved of zone==='earth'?[false,true]:[false]){
   stage.setResolved(resolved);
   const terrain=scene.getObjectByName(resolved?'earth-healed-terrain':'earth-broken-terrain');
   const b=earthBounds(zone);let total=0,open=0;
   terrain.traverse(o=>{const p=o.geometry?.attributes?.position;if(!p||o.name.startsWith('cave-fade-'))return;
    total+=p.count;
    // Reconstructed vertex positions still match the procedural terrain.
    for(let i=0;i<p.count;i+=157)assert(Math.abs(p.getY(i)-earthTerrain(zone,p.getX(i),p.getZ(i),resolved).y)<.0001);
   });
   for(let x=b.w+.4;x<b.e-.3;x+=.7)for(let z=b.n+.4;z<b.s-.3;z+=.7)if(earthWalkable(zone,x,z,.18,resolved)&&!stage.obstacles.blocks(x,z,x,z,.18))open++;
   const [count,reachable,obstacles,y]=baseline[`${zone}:${soft}:${resolved}`];
   assert.equal(total,count);assert.equal(open,reachable);assert.equal(stage.obstacles.size,obstacles);assert(Math.abs(stage.height(0,0)-y)<1e-9);
  }
 }
});
test('real earth slopes expose bedrock while travelled surfaces, pads and the unrepaired fissure stay distinct',()=>{
 for(const zone of ['earth','earthland'])for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildEarthScene(scene,zone,soft);
  for(const resolved of zone==='earth'?[false,true]:[false]){
   stage.setResolved(resolved);
   const terrain=scene.getObjectByName(resolved?'earth-healed-terrain':'earth-broken-terrain'),a=terrain.geometry.attributes;
   const rock=a.bedrockPaint;
   assert.equal(rock?.count,a.position.count);
   let exposed=0,road=0,wood=0,pads=0,fissure=0;
   for(let i=0;i<rock.count;i++){
    const x=a.position.getX(i),z=a.position.getZ(i),w=rock.getX(i),t=earthTerrain(zone,x,z,resolved);
    assert(Number.isFinite(w)&&w>=0&&w<=1);
    if(w>.55){exposed++;assert(a.forestCover.getX(i)<=.47);}
    if(t.path<.8){road++;assert(w<.001);}
    if(a.forestCover.getX(i)>.5)wood++;
    if(zone==='earth'&&EARTH_HOUSES.some(h=>Math.abs(x-h.x)<h.w/2&&Math.abs(z-h.z)<h.d/2)){pads++;assert(w<.001);}
    if(zone==='earth'&&!resolved&&crackDist(x,z)<.2){fissure++;assert(w<.001);if(t.crack>.8){assert(a.soilPaint.getX(i)>.79);assert(a.forestCover.getX(i)<.001);}}
   }
   assert(exposed>100,'rock strata are visible on the original slopes');assert(road>100);assert(wood>100);
   if(zone==='earth'){const trim=scene.getObjectByName('exposed-fissure-rock-and-branching-cracks');assert.equal(trim.visible,!resolved);assert.equal(trim.geometry.attributes.uv.count,trim.geometry.attributes.position.count);assert.equal(trim.material.userData.rockPaint,true);assert(pads>10);if(!resolved)assert(fissure>10);}
  }
 }
});
test('cave wall paint has geographically local wet stone, retains torch warmth and stays on the existing wall pass',()=>{
 // Dampness belongs to the spring, not to every cave wall or ceiling.
 const near={...clayTerrain(CLAY_SPRING.x,CLAY_SPRING.z),y:.18,pool:1.14,wall:.32,rim:1.1};
 const wet=cavePaint(CLAY_SPRING.x,CLAY_SPRING.z,near);
 const dry=cavePaint(CLAY_SPRING.x,CLAY_SPRING.z,{...near,pool:1.9});
 const high=cavePaint(CLAY_SPRING.x,CLAY_SPRING.z,{...near,y:5,wall:4});
 const highDry=cavePaint(CLAY_SPRING.x,CLAY_SPRING.z,{...near,y:5,wall:4,pool:1.9});
 assert(wet.r<dry.r);
 assert(Math.abs(high.r-highDry.r)<.0001&&Math.abs(high.g-highDry.g)<.0001&&Math.abs(high.b-highDry.b)<.0001);
 const p=CLAY_TORCHES[0],lamp=cavePaint(p.x,p.z,{...clayTerrain(p.x,p.z),pool:2,wall:1,y:1});
 assert(lamp.r>lamp.b*1.3,'warm local torch remains readable');
 const scene=new T.Scene();buildEarthScene(scene,'clay',false);
 let wall;
 scene.traverse(o=>{if(!wall&&o.name?.startsWith('cave-solid-rock-'))wall=o;});
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <alphatest_fragment>'};
 wall.material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/mineralBedding/);
 assert.match(shader.fragmentShader,/rockFracture/);
 assert.equal(wall.material.transparent,false);
});
