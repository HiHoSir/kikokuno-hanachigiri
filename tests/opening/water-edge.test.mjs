import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as edge from '../../game/water-edge.mjs';
import {createSeaWater,createSawaneWater,createRegionalWater,paintRegionalDepth} from '../../game/sawane-water-surface.mjs';

test('signed waterline comes from the actual sampled bed and its grade, not distance to a drawn coastline',()=>{
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,0,0,1,0,0],3));
 const mesh=new T.Mesh(geom,createSeaWater());
 edge.paintSeaShore(mesh,(x,z)=>x*.5,0);
 const a=geom.getAttribute('shoreInfo');
 assert.equal(a.count,3);
 assert(a.getX(0)===.5&&a.getX(2)===-.5);
 assert.equal(a.getX(1),0);assert.equal(a.getY(1),1);assert.equal(a.getZ(1),.5);
 assert.deepEqual([...geom.attributes.position.array],[-1,0,0,0,0,0,1,0,0]);
});
test('coastal impacts are sampled from intersected land triangles, steep shores only, with no open sea or flat sand spray',()=>{
 const make=(slope,offset=0,sign=1)=>new Float32Array(Array.from({length:4},(_,j)=>Array.from({length:4},(_,i)=>sign*(i-1.35)*slope+offset)).flat());
 const args={x0:0,z0:0,dx:1,dz:1,nx:3,nz:3,waterY:0};
 const sites=edge.shoreImpactSites({...args,heights:make(1.4),limit:5});
 assert(sites.length>0&&sites.length<=5);for(const q of sites){assert(Math.abs(q.x-1.35)<.001);assert(q.inX>.7);assert(q.y===0);}
 assert.equal(edge.shoreImpactSites({...args,heights:make(.06)}).length,0);
 assert.equal(edge.shoreImpactSites({...args,heights:make(1.4,-20)}).length,0);
 const lee=edge.shoreImpactSites({...args,heights:make(1.4,0,-1)});assert(lee.length>0&&lee.every(q=>q.strength<sites[0].strength),'swell still breaks against steep lee shores, but weaker than windward');
 const batch=edge.makeCoastalImpact(sites,{time:{value:0},soft:false});
 assert(batch.isMesh);assert.equal(batch.material.depthWrite,false);assert(batch.geometry.attributes.position.count<=sites.length*64);
 assert(batch.geometry.attributes.impactSeed.count===batch.geometry.attributes.position.count);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <color_fragment>'};
 batch.material.onBeforeCompile(shader);assert.match(shader.vertexShader,/impactAge/);assert.match(shader.fragmentShader,/impactFade/);
});
test('shared shaders distinguish strong sea wash, stream lace and quiet clear ponds; paddies and waterfalls do not receive sea foam',()=>{
 const sea=createSeaWater({windShore:true});assert.match(sea.fragmentShader,/shoreSeaWash/);assert.equal(sea.uniforms.shoreWind.value,1);
 assert.deepEqual(sea.defaultAttributeValues.shoreInfo,[0,0,1]);
 const sawane=createSawaneWater({clearShallows:true});assert.match(sawane.fragmentShader,/shoreQuietLace/);
 assert.match(sawane.fragmentShader,/if\(brook>.5\)/);
 const cave=createRegionalWater('pool',undefined,{clearShallows:true,caveStill:true});assert.equal(cave.uniforms.caveStill.value,1);
 assert.match(cave.fragmentShader,/shoreQuietLace/);assert.match(cave.fragmentShader,/if\(caveStill<.5\)/);
 const fall=createRegionalWater('spring');assert.equal(fall.defines.WATER_MODE,3);
 assert.match(fall.fragmentShader,/#if WATER_MODE == 3/);
});

import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
import {WIND_BRIDGE,toContinuousWorld} from '../../game/wind-field-model.mjs';
test('real connected wind field carries actual signed coastal distance and sparse per-chunk impacts',()=>{
 const scene=new T.Scene();
 const west={height:(x,z)=>overlandFloor(x,z,overlandGrid(false),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const stage=buildConnectedWind(scene,false,{middle:new T.Texture(),cedar:new T.Texture()},west);
 const p=toContinuousWorld(WIND_BRIDGE.a),cam=new T.PerspectiveCamera(52,1,.1,160);
 cam.position.set(p.x,8,p.z+3);stage.update(3,false,cam,p);
 let coast=0,impact=0,positive=false,negative=false;
 scene.traverse(o=>{
  if(o.name==='world-coastal-water'){
   coast++;assert.equal(o.material.uniforms.shoreClock,stage.windTime);const a=o.geometry.attributes.shoreInfo;assert.equal(a.count,o.geometry.attributes.position.count);
   for(let i=0;i<a.count;i++){assert.equal(a.getY(i),1);positive||=a.getX(i)>0;negative||=a.getX(i)<0;}
  }
  if(o.name==='wind-shore-foam'){
   impact++;assert(o.userData.shoreImpact.count<=24);assert.equal(o.geometry.attributes.position.count,o.userData.shoreImpact.count*64);assert.equal(o.geometry.index.count,o.userData.shoreImpact.count*96);
  }
 });assert(coast&&impact&&positive&&negative);assert(impact<=coast);
});

test('one advancing crest arrives at the shore, lifts water then retreats, and strong wind spray follows arrival',()=>{
 const early=edge.shoreSwashState(.05,1),peak=edge.shoreSwashState(.52,1),late=edge.shoreSwashState(.99,1);
 assert(early.crest>1.15&&peak.crest===0&&late.crest===0);
 assert(early.lift===0&&peak.lift>.20&&late.lift===0);
 assert(early.spray===0&&peak.spray>0&&late.spray<1e-12);
 assert(edge.shoreSwashState(.52,0).lift<peak.lift);
 const sea=createSeaWater({windShore:true});
 assert.match(sea.vertexShader,/shoreRunup\(phase,windy\)/);
 assert.match(sea.vertexShader,/vShoreInfo\.x\+=lift/);
 assert.match(sea.fragmentShader,/contact\.x\/max\(\.15,contact\.z\)/);
 assert.doesNotMatch(sea.fragmentShader,/float wave=sin\(d\*/);
});

test('a crest never floats alone offshore: foam has a connected bank-side wash at every phase',()=>{
 for(const windy of [0,1])for(const phase of [0,.18,.35,.52,.73,.96]){
  const q=edge.shoreSwashState(phase,windy);
  assert.ok(q.crest<=1.45,'crest stays at the actual shoreline');
  assert.ok(q.contactFoam>=.48,'continuous contact even under reduced motion');
  assert.ok(q.wash>=.24,'shore-connected water behind the advancing crest');
 }
 assert.match(edge.seaShoreGLSL,/shoreFoamEnvelope\(d,phase,windy\)/);
});

test('wind spray is an indexed bank-anchored droplet and mist cloud, never an opaque triangular shard',()=>{
 const site={x:1,y:0,z:2,inX:1,inZ:0,strength:.9,phase:.4,length:1};
 const clock={value:1},q=edge.makeCoastalImpact([site],{time:clock}),g=q.geometry;
 assert.equal(g.attributes.position.count,64);assert.equal(g.index.count,96);
 const uv=g.getAttribute('impactCorner'),p=g.attributes.position,shape=g.attributes.impactShape;
 assert.equal(uv.count,64);assert.equal(shape.count,64);
 for(let i=0;i<64;i+=4){
  assert.deepEqual(Array.from({length:4},(_,k)=>[uv.getX(i+k),uv.getY(i+k)]),[[-1,-1],[1,-1],[1,1],[-1,1]]);
  for(let k=1;k<4;k++)assert.deepEqual([p.getX(i+k),p.getY(i+k),p.getZ(i+k)],[p.getX(i),p.getY(i),p.getZ(i)]);
 }
 assert.equal(Array.from({length:16},(_,k)=>shape.getW(k*4)).filter(w=>w===1).length,2);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <color_fragment>'};
 q.material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.coastalWindTime,clock);
 assert.match(shader.vertexShader,/impactCorner/);assert.match(shader.vertexShader,/viewVelocity/);
 assert.match(shader.fragmentShader,/dot\(impactUV,impactUV\)/);
 assert.match(shader.fragmentShader,/smoothstep/);assert.match(shader.fragmentShader,/discard/);
 assert.equal(q.material.depthWrite,false);
 const soft=edge.makeCoastalImpact([site],{soft:true});assert(soft.geometry.attributes.position.count>=18);assert(!soft.geometry.attributes.impactCorner);
});

import * as waterSurface from '../../game/sawane-water-surface.mjs';
import {deepLake,LAKE} from '../../game/overland.mjs';
test('field lake remains visibly water at its actual shallow terrain depths, not a transparent grass basin',()=>{
 assert.equal(typeof waterSurface.outdoorWaterOpacity,'function');const {outdoorWaterOpacity}=waterSurface;const depths=[];
 for(let x=-1;x<16;x+=.5)for(let z=-28;z<-6;z+=.5)if(deepLake(x,z)<0){
  const d=LAKE-overlandFloor(x,z,overlandGrid(false));if(d>0)depths.push(d);
 }
 depths.sort((a,b)=>a-b);
 const median=depths[Math.floor(depths.length/2)];
 assert.ok(median>.4&&median<.8);
 assert.ok(outdoorWaterOpacity('lake',median,.4,.1)>=.77);
 assert.ok(outdoorWaterOpacity('lake',1.35,.4,0)>=.94);
 assert.ok(outdoorWaterOpacity('lake',.08,.4,0)<.70);
});
test('surface presence is tuned by water type; shallow streams and paddies remain translucent, sea and cave retain existing profiles',()=>{
 assert.equal(typeof waterSurface.outdoorWaterOpacity,'function');const {outdoorWaterOpacity}=waterSurface;for(const kind of ['lake','brook','pool','paddy']){
  const near=outdoorWaterOpacity(kind,.12,.7,.1),far=outdoorWaterOpacity(kind,.12,.12,.1);
  assert.ok(near>=.35&&near<=.78,kind);assert.ok(far>near,kind+' grazing-angle surface');
  assert.ok(outdoorWaterOpacity(kind,.6,.7,0)>near);
 }
 assert.ok(outdoorWaterOpacity('paddy',.1,.7,0)<.58);
 const lake=createRegionalWater('lake',undefined,{clearShallows:true,springClarity:true});
 const cave=createRegionalWater('pool',undefined,{clearShallows:true,caveStill:true});
 assert.match(lake.fragmentShader,/outdoorWaterAlpha\(vWaterDepth/);
 assert.match(cave.fragmentShader,/caveStill>.5/);
 assert.match(createSawaneWater({clearShallows:true}).fragmentShader,/outdoorWaterAlpha\(vWaterDepth/);
 assert.equal(createSeaWater().transparent,false);
});

test('shared shallow-water GLSL avoids WebGL2 reserved identifiers in every regional material',()=>{
 const materials=[
  createSawaneWater({clearShallows:true}),
  ...['lake','brook','pool','spring'].map(k=>createRegionalWater(k,undefined,{clearShallows:true,caveStill:k==='pool'}))
 ];
 for(const m of materials){
  // GLSL ES 3.00 reserves patch for tessellation. It was accepted by
  // the JS tests but rejected by both actual WebKit and Chromium.
  assert.doesNotMatch(m.fragmentShader,/\b(?:float|vec[234]|int|bool)\s+patch\b/);
 }
});
test('connected coast west and east use one sea-color function with actual physical depth and identical deep ocean color',async()=>{
 const mod=await import('../../game/sawane-regional-water.mjs');
 assert.equal(typeof mod.connectedSeaPaint,'function');
 const shallow=mod.connectedSeaPaint(65,5,-.3,-.4),deep=mod.connectedSeaPaint(65,5,-.3,-10);
 assert(shallow.r>deep.r&&shallow.g>deep.g);
 assert.deepEqual(deep.toArray(),mod.connectedSeaPaint(102,11,-.3,-50).toArray());
 const {readFileSync}=await import('node:fs');
 for(const file of ['overland-scene.mjs','world-expedition-scene.mjs']){
  assert.match(readFileSync(new URL('../../game/'+file,import.meta.url),'utf8'),/connectedSeaPaint\(/);
 }
});
test('connected ocean winds vary continuously in world space instead of changing at a mesh edge',()=>{
 const sea=createSeaWater({windShore:true,windTransition:[65,18]});
 assert.deepEqual(sea.uniforms.shoreWindTransition.value.toArray(),[65,18]);
 assert.match(sea.vertexShader,/regionalShoreWind\(p\)/);
 assert.match(sea.fragmentShader,/regionalShoreWind\(p\)/);
 assert.match(sea.fragmentShader,/smoothstep\(shoreWindTransition.x-shoreWindTransition.y/);
 assert.equal(createSeaWater().uniforms.shoreWindTransition.value.y,0);
});
