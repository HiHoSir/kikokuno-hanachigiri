import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {readFileSync} from 'node:fs';
const source=f=>readFileSync(new URL('../../game/'+f+'.mjs',import.meta.url),'utf8');
test('shared daylight reflection uses exactly the sky texture and phase, including cloned stream; cave and vertical falls excluded',async()=>{
 const {mountDaylightSky,bindDaylightWater}=await import('../../game/daylight-sky.mjs');
 const {createSeaWater,createRegionalWater,createSawaneWater}=await import('../../game/sawane-water-surface.mjs');
 const outdoor=new T.Scene(),sky=mountDaylightSky(outdoor,false);
 const sea=createSeaWater(),lake=createRegionalWater('lake',undefined,{clearShallows:true,springClarity:true}),paddy=createSawaneWater({clearShallows:true}),brook=paddy.clone();
 const fall=createRegionalWater('spring'),cave=createRegionalWater('pool',undefined,{clearShallows:true,caveStill:true});
 for(const mat of [sea,lake,paddy,brook,fall,cave])outdoor.add(new T.Mesh(new T.PlaneGeometry(1,1),mat));
 assert.equal(bindDaylightWater(outdoor),4);
 for(const mat of [sea,lake,paddy,brook]){
  assert.equal(mat.uniforms.daylightPanorama.value,sky.material.uniforms.panorama.value);
  assert.equal(mat.uniforms.daylightPhase,sky.material.uniforms.phase);
  assert.equal(mat.uniforms.daylightReflection.value,1);
  assert.match(mat.fragmentShader,/texture2D\(daylightPanorama/);
 }
 assert.doesNotMatch(sea.fragmentShader,/\bfloat patch\b/, "GLSL ES 3 reserves patch");
 assert.equal(sea.transparent,false);assert.equal(sea.depthWrite,true);
 assert.equal(lake.transparent,true);assert.equal(paddy.transparent,true);
 assert.equal(fall.uniforms.daylightReflection.value,0);assert.equal(cave.uniforms.daylightReflection.value,0);
 const underground=new T.Scene(),still=createRegionalWater('pool',undefined,{clearShallows:true,caveStill:true});
 underground.add(new T.Mesh(new T.PlaneGeometry(1,1),still));
 assert.equal(bindDaylightWater(underground),0);assert.equal(still.uniforms.daylightReflection.value,0);
});
test('all ocean variants use the shared opaque water material and app binds once for every outdoor scene',()=>{
 for(const f of ['overland-scene','northeast-field-scene','hanagasumino','hanagasumino-return-scene'])assert.match(source(f),/createSeaWater\(/,f);
 assert.match(source('app'),/bindDaylightWater\(world\)/);
});
